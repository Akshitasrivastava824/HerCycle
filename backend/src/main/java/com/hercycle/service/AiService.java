package com.hercycle.service;

import com.hercycle.dto.*;
import com.hercycle.entity.DailySymptomRecord;
import com.hercycle.entity.FlowIntensity;
import com.hercycle.entity.PainIntensity;
import com.hercycle.entity.SymptomType;
import com.hercycle.repository.DailySymptomRecordRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class AiService {

    private static final Pattern ISO_DATE = Pattern.compile("\\b(\\d{4})-(\\d{1,2})-(\\d{1,2})\\b");
    private static final Pattern DMY_DATE = Pattern.compile("\\b(\\d{1,2})[-/](\\d{1,2})[-/](\\d{4})\\b");

    private final DashboardService dashboardService;
    private final PeriodService periodService;
    private final SymptomService symptomService;
    private final DailySymptomRecordRepository symptomRepository;
    private final String geminiApiKey;
    private final RestClient restClient;

    public AiService(
            DashboardService dashboardService,
            PeriodService periodService,
            SymptomService symptomService,
            DailySymptomRecordRepository symptomRepository,
            @Value("${app.ai.gemini-api-key:}") String geminiApiKey) {
        this.dashboardService = dashboardService;
        this.periodService = periodService;
        this.symptomService = symptomService;
        this.symptomRepository = symptomRepository;
        this.geminiApiKey = geminiApiKey;
        this.restClient = RestClient.create();
    }

    public AiChatResponse chat(Long userId, AiChatRequest request) {
        String lang = resolveLanguage(request.message(), request.language());

        // 1. If Full AI Control is enabled, try executing real database actions from natural language
        if (Boolean.TRUE.equals(request.fullControlEnabled())) {
            AiChatResponse actionResult = tryExecuteAction(userId, request.message(), lang);
            if (actionResult != null) {
                return actionResult;
            }
        }

        DashboardDto dash = dashboardService.getDashboard(userId);
        List<DailySymptomRecord> recentSymptoms = symptomRepository.findByUserIdOrderByRecordDateDesc(userId)
                .stream().limit(5).toList();

        // 2. Optional external Gemini LLM
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            try {
                String llmReply = callGemini(dash, recentSymptoms, request, lang);
                if (llmReply != null && !llmReply.isBlank()) {
                    RouteHint hint = detectRouteHint(request.message());
                    return new AiChatResponse(
                            llmReply,
                            lang,
                            hint.route,
                            hint.label,
                            null,
                            defaultFollowUps(lang)
                    );
                }
            } catch (Exception ignored) {
                // Fall back to trained HerCycle engine
            }
        }

        return buildTrainedResponse(dash, recentSymptoms, request.message(), request.currentRoute(), lang, Boolean.TRUE.equals(request.fullControlEnabled()));
    }

    private AiChatResponse tryExecuteAction(Long userId, String rawMsg, String lang) {
        String q = rawMsg.toLowerCase(Locale.ROOT);
        List<LocalDate> dates = extractDates(rawMsg);

        boolean wantsPeriod = containsAny(q, "period", "bleeding", "cycle start", "start hua", "shuru hua", "flow", "mahina");
        boolean wantsSymptom = containsAny(q, "pain", "cramp", "headache", "back pain", "bloat", "fatigue", "nausea", "mood", "dard", "symptom");

        // Auto-log Period if dates are provided and user mentions period/start
        if (wantsPeriod && !dates.isEmpty()) {
            LocalDate startDate = dates.get(0);
            LocalDate endDate = dates.size() > 1 ? dates.get(1) : null;
            FlowIntensity flow = detectFlow(q);

            try {
                PeriodResponse saved = periodService.createPeriod(userId, new PeriodRequest(
                        startDate,
                        endDate,
                        null,
                        flow,
                        containsAny(q, "previous pain", "pichle"),
                        null,
                        "Logged automatically by HerCycle AI"
                ));

                String reply = switch (lang) {
                    case "Hindi" -> "**हो गया! मैंने आपका पीरियड रिकॉर्ड सेव कर दिया है:**\n- **Start Date:** " + saved.startDate() + (saved.endDate() != null ? "\n- **End Date:** " + saved.endDate() : "") + "\n- **Flow:** " + saved.flowIntensity() + "\n- **Next Estimated Period:** " + (saved.effectivePredictedNextStartDate() != null ? saved.effectivePredictedNextStartDate() : "Calculated") + "\n\nआप इसे **Period Tracker** या **Calendar** पर देख सकती हैं!";
                    case "Hinglish" -> "**Done! Maine aapka period record automatically PostgreSQL mein save kar diya hai:**\n- **Start Date:** " + saved.startDate() + (saved.endDate() != null ? "\n- **End Date:** " + saved.endDate() : "") + "\n- **Flow Intensity:** " + saved.flowIntensity() + "\n- **Next Predicted Period:** " + (saved.effectivePredictedNextStartDate() != null ? saved.effectivePredictedNextStartDate() : "Updated") + "\n\nAap **Period Tracker** khol kar isse dekh ya edit kar sakti hain!";
                    default -> "**Done! I automatically saved your period record:**\n- **Start Date:** " + saved.startDate() + (saved.endDate() != null ? "\n- **End Date:** " + saved.endDate() : "") + "\n- **Flow Intensity:** " + saved.flowIntensity() + "\n- **Next Estimated Period:** " + (saved.effectivePredictedNextStartDate() != null ? saved.effectivePredictedNextStartDate() : "Updated") + "\n\nOpen **Period Tracker** anytime to review or edit it.";
                };

                return new AiChatResponse(reply, lang, "/periods", "View Saved Period", "PERIOD_CREATED", defaultFollowUps(lang));
            } catch (Exception ex) {
                String errReply = switch (lang) {
                    case "Hinglish" -> "Main yeh period save nahi kar paya kyunki: **" + ex.getMessage() + "**\nKripya sahi date check karein aur dobara bolein!";
                    case "Hindi" -> "मैं यह रिकॉर्ड सेव नहीं कर पाया: **" + ex.getMessage() + "**";
                    default -> "I couldn't save that period record: **" + ex.getMessage() + "**";
                };
                return new AiChatResponse(errReply, lang, "/periods", "Open Period Tracker", null, defaultFollowUps(lang));
            }
        }

        // Auto-log Pain & Symptoms
        if (wantsSymptom && (!dates.isEmpty() || containsAny(q, "today", "aaj", "log", "save", "add", "record", "hai", "feeling"))) {
            LocalDate recordDate = !dates.isEmpty() ? dates.get(0) : LocalDate.now();
            PainIntensity pain = detectPain(q);
            Set<SymptomType> syms = detectSymptoms(q);

            try {
                SymptomResponse saved = symptomService.createSymptom(userId, new SymptomRequest(
                        recordDate,
                        pain,
                        syms,
                        null,
                        null,
                        containsAny(q, "before", "pehle"),
                        containsAny(q, "during", "dauran"),
                        containsAny(q, "after", "baad"),
                        false,
                        null,
                        null,
                        "Logged automatically by HerCycle AI"
                ));

                String reply = switch (lang) {
                    case "Hindi" -> "**हो गया! मैंने आपके लक्षण सेव कर दिए हैं:**\n- **Date:** " + saved.recordDate() + "\n- **Pain Level:** " + saved.painIntensityLabel() + "\n- **Symptoms:** " + (saved.symptoms().isEmpty() ? "None specified" : saved.symptoms().size() + " selected");
                    case "Hinglish" -> "**Done! Maine aapka symptom & pain log save kar diya hai:**\n- **Date:** " + saved.recordDate() + "\n- **Pain Intensity:** " + saved.painIntensityLabel() + "\n- **Symptoms:** " + (saved.symptoms().isEmpty() ? "Daily check-in" : saved.symptoms().size() + " symptom(s) saved") + "\n\nAap **Pain & Symptoms** page par isse dekh sakti hain!";
                    default -> "**Done! I automatically saved your daily symptom log:**\n- **Date:** " + saved.recordDate() + "\n- **Pain Intensity:** " + saved.painIntensityLabel() + "\n- **Symptoms:** " + (saved.symptoms().isEmpty() ? "Daily check-in" : saved.symptoms().size() + " symptom(s) saved");
                };

                return new AiChatResponse(reply, lang, "/symptoms", "View Saved Symptoms", "SYMPTOM_CREATED", defaultFollowUps(lang));
            } catch (Exception ex) {
                return new AiChatResponse("Could not save symptom log: **" + ex.getMessage() + "**", lang, "/symptoms", "Open Pain & Symptoms", null, defaultFollowUps(lang));
            }
        }

        return null;
    }

    private List<LocalDate> extractDates(String text) {
        List<LocalDate> found = new ArrayList<>();
        String q = text.toLowerCase(Locale.ROOT);
        if (q.contains("today") || q.contains("aaj")) {
            found.add(LocalDate.now());
        }
        if (q.contains("yesterday") || q.contains("kal")) {
            found.add(LocalDate.now().minusDays(1));
        }

        Matcher iso = ISO_DATE.matcher(text);
        while (iso.find()) {
            try {
                found.add(LocalDate.of(
                        Integer.parseInt(iso.group(1)),
                        Integer.parseInt(iso.group(2)),
                        Integer.parseInt(iso.group(3))
                ));
            } catch (Exception ignored) {}
        }

        Matcher dmy = DMY_DATE.matcher(text);
        while (dmy.find()) {
            try {
                found.add(LocalDate.of(
                        Integer.parseInt(dmy.group(3)),
                        Integer.parseInt(dmy.group(2)),
                        Integer.parseInt(dmy.group(1))
                ));
            } catch (Exception ignored) {}
        }
        return found;
    }

    private FlowIntensity detectFlow(String q) {
        if (q.contains("very heavy")) return FlowIntensity.VERY_HEAVY;
        if (q.contains("heavy")) return FlowIntensity.HEAVY;
        if (q.contains("light")) return FlowIntensity.LIGHT;
        return FlowIntensity.MODERATE;
    }

    private PainIntensity detectPain(String q) {
        if (containsAny(q, "very severe", "bahut tez", "unbearable")) return PainIntensity.VERY_SEVERE;
        if (containsAny(q, "severe", "tez", "zyada")) return PainIntensity.SEVERE;
        if (containsAny(q, "moderate", "medium", "theek")) return PainIntensity.MODERATE;
        if (containsAny(q, "mild", "halka", "thoda")) return PainIntensity.MILD;
        if (containsAny(q, "no pain", "bina dard")) return PainIntensity.NO_PAIN;
        return PainIntensity.MILD;
    }

    private Set<SymptomType> detectSymptoms(String q) {
        Set<SymptomType> set = new HashSet<>();
        if (containsAny(q, "abdominal", "stomach", "pet")) set.add(SymptomType.LOWER_ABDOMINAL_PAIN);
        if (containsAny(q, "back", "kamar", "peeth")) set.add(SymptomType.BACK_PAIN);
        if (containsAny(q, "headache", "sir", "sar")) set.add(SymptomType.HEADACHE);
        if (containsAny(q, "cramp", "ainthan")) set.add(SymptomType.CRAMPS);
        if (containsAny(q, "breast", "chest")) set.add(SymptomType.BREAST_TENDERNESS);
        if (containsAny(q, "bloat", "gas", "sujan")) set.add(SymptomType.BLOATING);
        if (containsAny(q, "fatigue", "tired", "thakan")) set.add(SymptomType.FATIGUE);
        if (containsAny(q, "nausea", "ulti", "chakkar")) set.add(SymptomType.NAUSEA);
        if (containsAny(q, "mood", "gussa", "sad")) set.add(SymptomType.MOOD_SWINGS);
        return set;
    }

    @SuppressWarnings("unchecked")
    private String callGemini(DashboardDto dash, List<DailySymptomRecord> symptoms, AiChatRequest request, String lang) {
        String systemContext = """
                You are HerCycle AI, a warm, friendly, empathetic, and super flexible ChatGPT-like companion and women's menstrual health assistant.
                Match the user's exact language, tone, and vibe (English, Hindi in Devanagari, or Hinglish). Be natural, conversational, and engaging—never robotic or repetitive!
                You can chat freely about anything (casual conversation, wellness, lifestyle, cycle questions, emotional support, or how to use HerCycle).
                User's live HerCycle data (use when relevant, don't force it into casual greetings):
                - Name: %s
                - Current Cycle Day: %s
                - Current Phase: %s
                - Last Period Date: %s
                - Next Predicted Period Date: %s
                - Average Cycle Length: %.1f days
                - Average Bleeding Duration: %.1f days
                - Recent Symptom Entries: %d
                App pages: Dashboard (/dashboard), Period Tracker (/periods), Pain & Symptoms (/symptoms), Calendar (/calendar), Search & Filter (/search), Analytics (/analytics), Profile & Settings (/profile), User Manual (/manual).
                Never diagnose medical conditions; gently suggest consulting a doctor for severe or persistent symptoms.
                """.formatted(
                dash.userName(),
                dash.currentCycleDay() != null ? "Day " + dash.currentCycleDay() : "Not started",
                dash.currentCyclePhase(),
                dash.lastPeriodDate() != null ? dash.lastPeriodDate().toString() : "None yet",
                dash.nextPredictedPeriodDate() != null ? dash.nextPredictedPeriodDate().toString() : "None yet",
                dash.averageCycleLength(),
                dash.averageBleedingDuration(),
                symptoms.size()
        );

        List<Map<String, Object>> contents = new ArrayList<>();
        if (request.history() != null) {
            for (AiChatRequest.ChatTurn turn : request.history()) {
                if (turn.text() == null || turn.text().isBlank()) continue;
                String role = "assistant".equalsIgnoreCase(turn.role()) ? "model" : "user";
                contents.add(Map.of("role", role, "parts", List.of(Map.of("text", turn.text()))));
            }
        }
        contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", request.message()))));

        Map<String, Object> body = Map.of(
                "systemInstruction", Map.of("parts", List.of(Map.of("text", systemContext))),
                "contents", contents
        );

        Map<String, Object> resp = restClient.post()
                .uri("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={key}", geminiApiKey)
                .body(body)
                .retrieve()
                .body(new ParameterizedTypeReference<>() {});

        if (resp == null) return null;
        List<Map<String, Object>> candidates = (List<Map<String, Object>>) resp.get("candidates");
        if (candidates == null || candidates.isEmpty()) return null;
        Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
        return parts != null && !parts.isEmpty() ? String.valueOf(parts.get(0).get("text")) : null;
    }

    private AiChatResponse buildTrainedResponse(
            DashboardDto dash,
            List<DailySymptomRecord> symptoms,
            String rawMsg,
            String currentRoute,
            String lang,
            boolean fullControl) {

        String q = rawMsg.toLowerCase(Locale.ROOT);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM dd, yyyy");
        String nextDate = dash.nextPredictedPeriodDate() != null ? dash.nextPredictedPeriodDate().format(fmt) : null;
        String lastDate = dash.lastPeriodDate() != null ? dash.lastPeriodDate().format(fmt) : null;

        // Greetings & Casual Chat
        if (containsAny(q, "hello", "hi ", "hey", "namaste", "hlo", "kaise ho", "how are you", "good morning", "good evening") || q.trim().equals("hi")) {
            String reply = switch (lang) {
                case "Hindi" -> "नमस्ते " + dash.userName() + "! मैं बिल्कुल ठीक हूँ। बताइए, आज मैं आपकी क्या मदद कर सकती हूँ?";
                case "Hinglish" -> "Hey " + dash.userName() + "! Main bilkul theek hoon. Aaj aap kis baare mein baat karna chahti hain?";
                default -> "Hello " + dash.userName() + "! I'm doing great. What would you like to talk about today?";
            };
            return new AiChatResponse(reply, lang, null, null, null, defaultFollowUps(lang));
        }

        // Casual "what are you doing / who are you / thanks"
        if (containsAny(q, "kya kar", "what are you doing", "who are you", "tum kaun", "apka naam", "your name")) {
            String reply = switch (lang) {
                case "Hindi" -> "मैं **HerCycle AI** हूँ, और अभी आपकी मदद करने के लिए तैयार हूँ! आप मुझसे अपने पीरियड चक्र, स्वास्थ्य सुझाव या ऐप के किसी भी हिस्से के बारे में पूछ सकती हैं।";
                case "Hinglish" -> "Main **HerCycle AI** hoon, aur abhi aapki help karne ke liye yahin hoon! Aap mujhse apne cycle, cramps relief, diet, ya HerCycle app ke kisi bhi feature ke baare mein baat kar sakti hain.";
                default -> "I'm **HerCycle AI**, right here and ready to chat with you! Feel free to ask me about your cycle, wellness tips, or anything inside HerCycle.";
            };
            return new AiChatResponse(reply, lang, null, null, null, defaultFollowUps(lang));
        }

        if (containsAny(q, "thank", "shukriya", "dhanyawad", "thx")) {
            String reply = switch (lang) {
                case "Hindi" -> "आपका स्वागत है " + dash.userName() + "! अपना ख्याल रखिए, जब भी ज़रूरत हो पूछ लीजिएगा।";
                case "Hinglish" -> "You're welcome, " + dash.userName() + "! Apna khayal rakhiyega, jab bhi zaroorat ho main yahin hoon.";
                default -> "You're very welcome, " + dash.userName() + "! Take care, and I'm always here whenever you need anything.";
            };
            return new AiChatResponse(reply, lang, null, null, null, defaultFollowUps(lang));
        }

        // Ovulation / Fertile Window
        if (containsAny(q, "ovulat", "fertile", "pregnancy", "conceive", "egg")) {
            String reply = switch (lang) {
                case "Hindi" -> "आमतौर पर ओव्यूलेशन अगले पीरियड से लगभग 14 दिन पहले होता है। आप **Dashboard** पर अपना वर्तमान फेज़ देख सकती हैं। *नोट: यह केवल एक अनुमान है, गर्भनिरोधक या मेडिकल सलाह नहीं।*";
                case "Hinglish" -> "Usually ovulation aapke next period se lagbhag **14 days pehle** hota hai. Aap **Dashboard** par apna current cycle phase dekh sakti hain! *Note: Yeh sirf ek general estimate hai, medical advice nahi.*";
                default -> "Ovulation typically occurs about **14 days before** your next period starts. You can check your estimated phase right on the **Dashboard**. *Note: This is a general estimate, not medical or contraceptive advice.*";
            };
            return new AiChatResponse(reply, lang, "/dashboard", "View Cycle Phase", null, defaultFollowUps(lang));
        }

        // Diet, Food, Exercise, Yoga, Late Period Wellness
        if (containsAny(q, "diet", "food", "eat", "khana", "khaye", "yoga", "exercise", "late", "delay", "irregular", "pms", "water", "tea")) {
            String reply = switch (lang) {
                case "Hindi" -> "**पीरियड्स के दौरान खान-पान और देखभाल:**\n- **क्या खाएं:** आयरन युक्त चीज़ें (पालक, अनार, खजूर), केला, डार्क चॉकलेट, और गुनगुना पानी या अदरक की चाय।\n- **हल्का व्यायाम:** हल्की वॉक या स्ट्रेचिंग ऐंठन कम करने में मदद करती है।\n- **लेट पीरियड:** तनाव, नींद की कमी या हार्मोनल बदलाव से पीरियड लेट हो सकता है। अगर 7+ दिन से ज़्यादा देरी हो तो डॉक्टर से सलाह लें।";
                case "Hinglish" -> "**Periods Wellness, Diet & Late Cycle Tips:**\n- **Kya khayein:** Iron-rich foods (palak, anar, dates), banana, warm ginger tea, aur khoob paani piyein.\n- **Exercise:** Light walk ya gentle stretching cramps aur mood swings mein kaafi relief deti hai.\n- **Late/Irregular Period:** Stress, neend ki kami, ya lifestyle changes se cycle delay ho sakta hai. Agar delay bahut zyada ho toh doctor se consult zaroor karein.";
                default -> "**Menstrual Wellness, Diet & Cycle Tips:**\n- **Nutrition:** Focus on iron-rich foods (spinach, lentils, dates), magnesium (bananas, dark chocolate), and warm herbal tea.\n- **Movement:** Gentle yoga, walking, and stretching help ease cramps and boost mood.\n- **Delayed Periods:** Stress, sleep changes, or travel can shift your cycle. If your period is significantly late or irregular, please consult a healthcare provider.";
            };
            return new AiChatResponse(reply, lang, "/symptoms", "Log Today's Wellness", null, defaultFollowUps(lang));
        }

        if (containsAny(q, "next period", "kab aayega", "kab hoga", "predict", "cycle day", "status", "agla period", "mera cycle", "analyze", "summary")) {
            String reply;
            if (nextDate == null) {
                reply = switch (lang) {
                    case "Hindi" -> "नमस्ते " + dash.userName() + "! अभी तक आपका कोई पीरियड रिकॉर्ड सेव नहीं है।\n\n**कैसे शुरू करें:**\n1. बाईं ओर **Period Tracker** पर क्लिक करें, या **Full AI Control** ऑन करके मुझे बताएं (जैसे: *'मेरा पीरियड 05-12-2026 को शुरू हुआ'*), मैं खुद सेव कर दूँगा!";
                    case "Hinglish" -> "Hi " + dash.userName() + "! Abhi tak aapka koi period record save nahi hai.\n\n**Shuru karne ke 2 tareeke:**\n1. Left sidebar mein **Period Tracker** par click karke **Record Period** dabayein.\n2. Ya **Full AI Control** ON karke mujhe seedha date batayein (jaise: *'Mera period 05-12-2026 ko start hua'*), main khud save kar dunga!";
                    default -> "Hi " + dash.userName() + "! You haven't logged a period record yet.\n\n**Two ways to start:**\n1. Open **Period Tracker** and click **Record Period**.\n2. Or turn ON **Full AI Control** above and tell me (e.g. *'Log my period starting 05-12-2026'*), and I will save it for you automatically!";
                };
                return new AiChatResponse(reply, lang, "/periods", "Open Period Tracker", null, defaultFollowUps(lang));
            }

            reply = switch (lang) {
                case "Hindi" -> "**आपका वर्तमान चक्र सारांश:**\n- **वर्तमान साइकिल दिन:** दिन " + dash.currentCycleDay() + " (" + dash.currentCyclePhase() + ")\n- **पिछला पीरियड:** " + lastDate + "\n- **अगली संभावित तारीख:** " + nextDate + "\n- **औसत साइकिल लंबाई:** " + dash.averageCycleLength() + " दिन";
                case "Hinglish" -> "**Aapka Live Cycle Summary:**\n- **Current Cycle Day:** Day " + dash.currentCycleDay() + " (" + dash.currentCyclePhase() + ")\n- **Last Period:** " + lastDate + "\n- **Next Estimated Period:** **" + nextDate + "**\n- **Average Cycle Length:** " + dash.averageCycleLength() + " days";
                default -> "**Your Live Cycle Summary:**\n- **Current Cycle Day:** Day " + dash.currentCycleDay() + " (" + dash.currentCyclePhase() + ")\n- **Last Period:** " + lastDate + "\n- **Next Estimated Period:** **" + nextDate + "**\n- **Average Cycle Length:** " + dash.averageCycleLength() + " days";
            };
            return new AiChatResponse(reply, lang, "/calendar", "View on Calendar", null, defaultFollowUps(lang));
        }

        if (containsAny(q, "period", "bleeding", "flow", "record", "log", "delete", "edit", "kaise add", "पीरियड")) {
            String tip = fullControl
                    ? "\n\n**Full AI Control ON hai:** Bas mujhe date batayein (jaise *'Mera period 05-12-2026 ko start hua, moderate flow'*), main turant save kar dunga!"
                    : "\n\n*Tip: Upar **Full AI Control** ON karengi toh main aapke bolne/likhne par khud period save kar sakta hoon!*";
            String reply = switch (lang) {
                case "Hindi" -> "**पीरियड रिकॉर्ड कैसे करें:**\n1. **Period Tracker** -> **Record Period** पर क्लिक करें।\n2. **Start Date**, **End Date**, और **Flow Intensity** चुनकर **Save** करें।" + tip;
                case "Hinglish" -> "**Period Record Kaise Karein:**\n1. **Period Tracker** -> **Record Period** click karein.\n2. **Start Date**, **End Date**, aur **Flow Intensity** select karke **Save** karein." + tip;
                default -> "**How to Record Periods:**\n1. Open **Period Tracker** -> click **Record Period**.\n2. Choose **Start Date**, **End Date**, and **Flow Intensity**, then click **Save**." + tip;
            };
            return new AiChatResponse(reply, lang, "/periods", "Go to Period Tracker", null, defaultFollowUps(lang));
        }

        if (containsAny(q, "pain", "symptom", "cramp", "headache", "dard", "bloating", "fatigue", "mood", "nausea", "दर्द", "लक्षण")) {
            String reply = switch (lang) {
                case "Hindi" -> "**दर्द और लक्षण कैसे ट्रैक करें:**\n**Pain & Symptoms** पेज खोलें -> **Log Daily Symptoms** दबाएं -> दर्द स्तर और लक्षण कार्ड चुनें।\n\n*Full AI Control ON करके आप मुझे सीधे बता सकती हैं: 'आज मुझे हल्का दर्द और सिरदर्द है'!*";
                case "Hinglish" -> "**Pain & Symptoms Kaise Track Karein:**\n**Pain & Symptoms** par jakar **Log Daily Symptoms** click karein, pain scale aur symptom cards select karein.\n\n*Full AI Control ON karke aap seedha likh sakti hain: 'Aaj mujhe severe cramps aur headache hai' — main khud save kar dunga!*";
                default -> "**How to Track Pain & Symptoms:**\nOpen **Pain & Symptoms** -> **Log Daily Symptoms**, select your pain scale and symptom cards.\n\n*With Full AI Control ON, you can just say: 'Log mild cramps and headache today' and I'll save it!*";
            };
            return new AiChatResponse(reply, lang, "/symptoms", "Open Pain & Symptoms", null, defaultFollowUps(lang));
        }

        if (containsAny(q, "calendar", "color", "pink", "date", "कैलेंडर")) {
            String reply = switch (lang) {
                case "Hindi" -> "**मेन्स्ट्रुअल कैलेंडर:** गुलाबी = वास्तविक पीरियड, लैवेंडर = अनुमानित दिन। किसी भी तारीख पर क्लिक करें!";
                case "Hinglish" -> "**Calendar:** Pink = actual period days, Dashed Lavender = estimated upcoming days. Kisi bhi date par click karke details dekhein!";
                default -> "**Menstrual Calendar:** Pink = actual period days, Dashed Lavender = estimated upcoming days. Click any date to view or log details!";
            };
            return new AiChatResponse(reply, lang, "/calendar", "Open Calendar", null, defaultFollowUps(lang));
        }

        if (containsAny(q, "search", "filter", "compare", "12 months", "history", "खोज")) {
            String reply = switch (lang) {
                case "Hindi" -> "**Search & Filter** पेज पर महीना, साल, दर्द स्तर या लक्षण से खोजें, और नीचे दो महीनों की तुलना करें।";
                case "Hinglish" -> "**Search & Filter** par month, year, pain level ya symptom se search karein, aur neeche 2 months compare karein.";
                default -> "Use **Search & Filter** to filter by month, year, date range, pain intensity, or symptoms, and compare any two months.";
            };
            return new AiChatResponse(reply, lang, "/search", "Open Search & Filter", null, defaultFollowUps(lang));
        }

        if (containsAny(q, "analytic", "chart", "graph", "report", "yearly", "monthly")) {
            return new AiChatResponse("**Analytics** shows interactive Bar, Area, Donut, and Line charts for any selected Month and Year.", lang, "/analytics", "Open Analytics", null, defaultFollowUps(lang));
        }

        if (containsAny(q, "theme", "color", "colour", "palette", "slider", "dark", "light", "setting", "profile", "logout", "password")) {
            return new AiChatResponse("Open **Profile & Settings** (or click your User ID at top-right) to change **6 Color Palettes**, adjust the **Light/Dark & Mixed Color Sliders**, or **Log Out**.", lang, "/profile", "Open Profile & Settings", null, defaultFollowUps(lang));
        }

        String fallback = switch (lang) {
            case "Hindi" -> "नमस्ते " + dash.userName() + "! मैं **HerCycle AI** हूँ। आप मुझसे पूछ सकती हैं या **Full AI Control** ऑन करके सीधे अपना पीरियड/लक्षण रिकॉर्ड सेव करवा सकती हैं!";
            case "Hinglish" -> "Hi " + dash.userName() + "! Main **HerCycle AI** hoon. Aap mujhse kuch bhi pooch sakti hain, ya **Full AI Control** ON karke seedha bol/likh kar apna period ya symptom record save karwa sakti hain!";
            default -> "Hi " + dash.userName() + "! I'm **HerCycle AI**. Ask me anything about your cycle or app features, or turn ON **Full AI Control** so I can automatically log periods and symptoms for you!";
        };
        return new AiChatResponse(fallback, lang, null, null, null, defaultFollowUps(lang));
    }

    private String resolveLanguage(String message, String requestedLang) {
        if (requestedLang != null && !requestedLang.isBlank() && !"Auto".equalsIgnoreCase(requestedLang)) {
            return requestedLang;
        }
        for (char c : message.toCharArray()) {
            if (c >= '\u0900' && c <= '\u097F') return "Hindi";
        }
        String lower = message.toLowerCase(Locale.ROOT);
        if (containsAny(lower, "kaise", "kya", "kab", "mera", "meri", "karo", "karu", "chahiye", "hai", "nahi", "btao", "batao", "dard", "fass", "apna", "aayega", "hua", "aaj")) {
            return "Hinglish";
        }
        return "English";
    }

    private boolean containsAny(String text, String... keywords) {
        for (String kw : keywords) {
            if (text.contains(kw)) return true;
        }
        return false;
    }

    private RouteHint detectRouteHint(String msg) {
        String q = msg.toLowerCase(Locale.ROOT);
        if (containsAny(q, "period", "bleeding")) return new RouteHint("/periods", "Open Period Tracker");
        if (containsAny(q, "pain", "symptom", "cramp", "dard")) return new RouteHint("/symptoms", "Open Pain & Symptoms");
        if (containsAny(q, "calendar")) return new RouteHint("/calendar", "Open Calendar");
        if (containsAny(q, "search", "filter", "compare")) return new RouteHint("/search", "Open Search & Filter");
        if (containsAny(q, "analytic", "chart")) return new RouteHint("/analytics", "Open Analytics");
        if (containsAny(q, "theme", "color", "palette", "profile", "setting", "logout")) return new RouteHint("/profile", "Open Profile & Settings");
        if (containsAny(q, "manual", "guide")) return new RouteHint("/manual", "Open User Manual");
        return new RouteHint(null, null);
    }

    private List<String> defaultFollowUps(String lang) {
        return switch (lang) {
            case "Hindi" -> List.of("मेरा अगला पीरियड कब आएगा?", "मेरा पीरियड 05-12-2026 को शुरू हुआ", "आज मुझे हल्का दर्द है");
            case "Hinglish" -> List.of("Mera next period kab aayega?", "Mera period 05-12-2026 ko start hua", "Aaj mujhe mild cramps hain");
            default -> List.of("When is my next period?", "Log period starting 05-12-2026", "Log mild cramps today");
        };
    }

    private record RouteHint(String route, String label) {}
}
