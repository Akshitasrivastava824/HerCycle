import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  LayoutDashboard,
  Droplets,
  HeartPulse,
  Calendar,
  Search,
  BarChart3,
  Palette,
  Brain,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { PageWrapper } from '../components/MotionPrimitives';

const MANUAL_SECTIONS = [
  {
    id: 'dashboard',
    icon: LayoutDashboard,
    route: '/dashboard',
    color: 'bg-purple-100 text-purple-700',
    title: {
      English: '1. Dashboard Overview',
      Hinglish: '1. Dashboard Overview (Home Screen)',
      Hindi: '1. डैशबोर्ड ओवरव्यू',
    },
    summary: {
      English: 'See your Current Cycle Day, Last Period Date, Next Predicted Period, Average Cycle Length, and Cycle Progress bar at a glance.',
      Hinglish: 'Yahan aapko Current Cycle Day, Last Period, Next Predicted Period, aur Cycle Progress bar ek hi jagah dikhte hain.',
      Hindi: 'यहाँ आप अपना वर्तमान साइकिल दिन, पिछला पीरियड, अगली संभावित तारीख और साइकिल प्रगति एक साथ देख सकती हैं।',
    },
    steps: {
      English: [
        'Click "Quick Add Period" to immediately log a period.',
        'Click "Quick Add Symptoms" to log today’s pain or symptoms.',
        'Scroll down to see Monthly Period History, Upcoming Predictions, and Recent Activity.',
      ],
      Hinglish: [
        '"Quick Add Period" button par click karke turant period log karein.',
        '"Quick Add Symptoms" button se aaj ka pain aur symptoms record karein.',
        'Neeche Monthly Period History, Upcoming Periods aur Recent Activity dekhein.',
      ],
      Hindi: [
        'तुरंत पीरियड दर्ज करने के लिए "Quick Add Period" दबाएं।',
        'आज का दर्द और लक्षण जोड़ने के लिए "Quick Add Symptoms" पर क्लिक करें।',
        'नीचे मासिक इतिहास और आने वाली संभावित तारीखें देखें।',
      ],
    },
    aiPrompt: {
      English: 'Explain how to use the Dashboard and check my cycle day',
      Hinglish: 'Dashboard kaise use karein aur mera cycle day kya hai?',
      Hindi: 'डैशबोर्ड का उपयोग कैसे करें?',
    },
    uiPreview: (
      <div className="p-3 rounded-xl bg-lavender-50/90 border border-lavender-200 space-y-2 text-[11px]">
        <div className="h-7 rounded-lg hercycle-gradient text-white px-2.5 flex items-center justify-between font-bold">
          <span>Welcome Hero</span>
          <span className="px-1.5 py-0.5 rounded bg-white/25">+ Quick Add</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {['Cycle Day', 'Last Period', 'Predicted', 'Avg Cycle'].map((c) => (
            <div key={c} className="p-1.5 rounded bg-white border border-lavender-100 text-center font-semibold text-slate-700">
              {c}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'periods',
    icon: Droplets,
    route: '/periods',
    color: 'bg-blush-100 text-blush-600',
    title: {
      English: '2. Period Tracker',
      Hinglish: '2. Period Tracker (Record, Edit & Adjust)',
      Hindi: '2. पीरियड ट्रैकर',
    },
    summary: {
      English: 'Record period start & end dates, bleeding duration, flow intensity, and manually adjust predicted dates.',
      Hinglish: 'Apne period start/end dates, flow intensity log karein, aur zaroorat ho toh predicted date manually adjust karein.',
      Hindi: 'पीरियड की शुरुआत और समाप्ति की तारीख, फ्लो और अनुमानित तारीख को मैन्युअल रूप से बदलें।',
    },
    steps: {
      English: [
        'Click "Record Period" at the top-right to open the modal form.',
        'Pick Start Date, optional End Date, Flow Intensity, and Notes.',
        'Use "Adjust Prediction" on any record to manually correct the next predicted date.',
      ],
      Hinglish: [
        'Top-right par "Record Period" click karein — ek form popup khulega.',
        'Start Date, End Date, Flow Intensity aur Notes bharke "Save Period" dabayein.',
        'Kisi bhi record par "Adjust Prediction" se next estimated date change kar sakti hain.',
      ],
      Hindi: [
        'ऊपर दाईं ओर "Record Period" बटन पर क्लिक करें।',
        'तारीख और फ्लो चुनकर "Save Period" दबाएं।',
        'अनुमानित तारीख सुधारने के लिए "Adjust Prediction" का उपयोग करें।',
      ],
    },
    aiPrompt: {
      English: 'How do I record, edit, or delete a period?',
      Hinglish: 'Period kaise record, edit ya delete karein?',
      Hindi: 'पीरियड कैसे रिकॉर्ड या एडिट करें?',
    },
    uiPreview: (
      <div className="p-3 rounded-xl bg-blush-50/80 border border-blush-200 space-y-2 text-[11px]">
        <div className="flex items-center justify-between font-bold text-blush-700">
          <span>Timeline View</span>
          <span className="px-2 py-0.5 rounded bg-blush-500 text-white">+ Record Period</span>
        </div>
        <div className="p-2 rounded-lg bg-white border border-blush-100 flex justify-between items-center">
          <span className="font-semibold text-slate-700">Dec 01 – Dec 05 · Moderate</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-lavender-100 text-lavender-800">Adjust</span>
        </div>
      </div>
    ),
  },
  {
    id: 'symptoms',
    icon: HeartPulse,
    route: '/symptoms',
    color: 'bg-rose-100 text-rose-700',
    title: {
      English: '3. Pain & Symptom Tracking',
      Hinglish: '3. Pain & Symptoms Tracking',
      Hindi: '3. दर्द और लक्षण ट्रैकिंग',
    },
    summary: {
      English: 'Track daily pain intensity (No Pain to Very Severe) and select symptoms like Cramps, Headache, Back Pain, and Bloating.',
      Hinglish: 'Rozana pain intensity scale (No Pain se Very Severe) aur symptom cards (Cramps, Back Pain, Headache) log karein.',
      Hindi: 'दैनिक दर्द स्तर और ऐंठन, सिरदर्द, पीठ दर्द जैसे लक्षणों को दर्ज करें।',
    },
    steps: {
      English: [
        'Click "Log Daily Symptoms" and pick the date.',
        'Tap a Pain Intensity level (Level 0 to Level 4).',
        'Tap matching symptom cards, check Before/During/After Period, and save.',
      ],
      Hinglish: [
        '"Log Daily Symptoms" par click karein aur date select karein.',
        'Pain Intensity Scale mein se Level 0 se 4 tak choose karein.',
        'Symptom cards par tap karein aur "Save Log" dabayein.',
      ],
      Hindi: [
        '"Log Daily Symptoms" पर क्लिक करें और तारीख चुनें।',
        'दर्द स्तर (Level 0 से 4) और लक्षण कार्ड चुनें।',
        'नोट्स लिखकर "Save Log" पर क्लिक करें।',
      ],
    },
    aiPrompt: {
      English: 'How do I track pain and symptoms?',
      Hinglish: 'Pain aur symptoms kaise track karein?',
      Hindi: 'दर्द और लक्षण कैसे ट्रैक करें?',
    },
    uiPreview: (
      <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200 space-y-2 text-[11px]">
        <div className="grid grid-cols-5 gap-1">
          {['No Pain', 'Mild', 'Mod', 'Severe', 'V.Sev'].map((l, i) => (
            <div key={l} className={`p-1 rounded text-center font-bold ${i === 1 ? 'bg-amber-200 text-amber-900' : 'bg-white text-slate-600'}`}>
              {l}
            </div>
          ))}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {['Cramps', 'Back Pain', 'Headache', 'Fatigue'].map((s) => (
            <span key={s} className="px-2 py-0.5 rounded bg-white border border-lavender-200 font-medium">
              {s}
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'calendar',
    icon: Calendar,
    route: '/calendar',
    color: 'bg-indigo-100 text-indigo-700',
    title: {
      English: '4. Interactive Menstrual Calendar',
      Hinglish: '4. Interactive Menstrual Calendar',
      Hindi: '4. इंटरैक्टिव कैलेंडर',
    },
    summary: {
      English: 'Color-coded monthly view showing actual periods (pink), predicted days (dashed lavender), pain, and symptoms.',
      Hinglish: 'Pink color = actual period, Dashed lavender = predicted period. Kisi bhi date par click karke us din ki detail dekhein.',
      Hindi: 'गुलाबी रंग वास्तविक पीरियड और लैवेंडर रंग अनुमानित दिन दिखाता है। किसी भी तारीख पर क्लिक करें।',
    },
    steps: {
      English: [
        'Use the Month/Year controls or "Today" button to switch months.',
        'Click any date box to open its Period & Symptom details on the right panel.',
      ],
      Hinglish: [
        'Upar Month/Year dropdown ya "Today" button se mahina badlein.',
        'Kisi bhi date box par click karein — right panel mein poori detail khul jayegi.',
      ],
      Hindi: [
        'ऊपर से महीना या साल बदलें या "Today" दबाएं।',
        'किसी भी तारीख पर क्लिक करके दाईं ओर पूरी जानकारी देखें।',
      ],
    },
    aiPrompt: {
      English: 'What do the colors on the Calendar mean?',
      Hinglish: 'Calendar ke colors ka kya matlab hai?',
      Hindi: 'कैलेंडर के रंगों का क्या मतलब है?',
    },
    uiPreview: (
      <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2 text-[11px]">
        <div className="grid grid-cols-7 gap-1">
          {[1, 2, 3, 4, 5, 6, 7].map((d) => (
            <div
              key={d}
              className={`p-1.5 rounded text-center font-bold ${
                d <= 3 ? 'bg-blush-500 text-white' : d === 6 ? 'border border-dashed border-lavender-500 bg-lavender-100' : 'bg-white'
              }`}
            >
              {d}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'search',
    icon: Search,
    route: '/search',
    color: 'bg-amber-100 text-amber-800',
    title: {
      English: '5. Advanced Search & Month Comparison',
      Hinglish: '5. Search, Filter & Compare Months',
      Hindi: '5. एडवांस्ड सर्च और तुलना',
    },
    summary: {
      English: 'Search across your full history by month, year, date range, pain intensity, or symptoms, and compare two months side-by-side.',
      Hinglish: 'Month, year, date range, pain ya symptom se records search karein, ya 2 alag months ko compare karein.',
      Hindi: 'महीना, साल, दर्द या लक्षण के अनुसार खोजें और दो महीनों की तुलना करें।',
    },
    steps: {
      English: [
        'Use quick chips like "Last 12 Months", "With Pain Only", or "No Pain Days".',
        'Or combine any filters and click "Apply Filters".',
        'Use "Compare Pain & Symptoms Between Two Months" at the bottom.',
      ],
      Hinglish: [
        'Upar "Last 12 Months" ya "With Pain Only" quick buttons use karein.',
        'Ya filters select karke "Apply Filters" dabayein.',
        'Neeche 2 months select karke "Compare" par click karein.',
      ],
      Hindi: [
        'ऊपर दिए गए क्विक बटन या फ़िल्टर चुनकर "Apply Filters" दबाएं।',
        'नीचे दो महीनों की तुलना करने के लिए "Compare" पर क्लिक करें।',
      ],
    },
    aiPrompt: {
      English: 'How do I search past periods and compare two months?',
      Hinglish: 'Purane periods search aur 2 months compare kaise karein?',
      Hindi: 'पुराने रिकॉर्ड कैसे खोजें और दो महीनों की तुलना कैसे करें?',
    },
    uiPreview: (
      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5 text-[11px]">
        <div className="flex gap-1.5">
          <span className="px-2 py-0.5 rounded bg-lavender-100 font-bold text-lavender-900">Last 12 Months</span>
          <span className="px-2 py-0.5 rounded bg-rose-100 font-bold text-rose-800">With Pain Only</span>
        </div>
        <div className="p-1.5 rounded bg-white border border-amber-100 text-slate-600">
          Month · Year · Pain Intensity · Symptom -&gt; Apply Filters
        </div>
      </div>
    ),
  },
  {
    id: 'analytics',
    icon: BarChart3,
    route: '/analytics',
    color: 'bg-emerald-100 text-emerald-700',
    title: {
      English: '6. Monthly & Yearly Analytics',
      Hinglish: '6. Monthly & Yearly Analytics Charts',
      Hindi: '6. मासिक और वार्षिक एनालिटिक्स',
    },
    summary: {
      English: 'Interactive Bar, Area, Donut, and Line charts showing cycle length, bleeding duration, pain days, and top symptoms.',
      Hinglish: 'Interactive charts (Bar, Area, Donut, Line) jisse aap apni yearly aur monthly health trends dekh sakti hain.',
      Hindi: 'चार्ट्स के माध्यम से साइकिल लंबाई, ब्लीडिंग अवधि और सबसे आम लक्षणों का विश्लेषण देखें।',
    },
    steps: {
      English: [
        'Select any Month and Year from the top-right dropdowns.',
        'Hover over any chart bar or point to inspect exact values.',
      ],
      Hinglish: [
        'Top-right se koi bhi Month aur Year select karein.',
        'Charts par hover karke exact numbers aur top symptoms dekhein.',
      ],
      Hindi: [
        'ऊपर दाईं ओर से महीना और साल चुनें।',
        'सटीक डेटा देखने के लिए चार्ट पर माउस ले जाएं।',
      ],
    },
    aiPrompt: {
      English: 'How do I view yearly and monthly analytics?',
      Hinglish: 'Analytics charts kaise dekhein?',
      Hindi: 'एनालिटिक्स चार्ट कैसे देखें?',
    },
    uiPreview: (
      <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-end gap-1.5 h-16">
        {[35, 65, 45, 85, 55, 70].map((h, i) => (
          <div key={i} className="flex-1 rounded-t bg-lavender-500/75" style={{ height: `${h}%` }} />
        ))}
      </div>
    ),
  },
  {
    id: 'settings',
    icon: Palette,
    route: '/profile',
    color: 'bg-fuchsia-100 text-fuchsia-700',
    title: {
      English: '7. Profile, Themes, Sliders & Logout',
      Hinglish: '7. Profile, Color Palettes, Sliders & Logout',
      Hindi: '7. प्रोफ़ाइल, थीम स्लाइडर और लॉगआउट',
    },
    summary: {
      English: 'Switch between 6 color palettes, adjust the Light/Dark tone slider, mix custom rainbow colors, or log out safely.',
      Hinglish: '6 Color Palettes mein se choose karein, Light/Dark slider adjust karein, Mixed Color sliders chalayein, aur yahan se Log Out karein.',
      Hindi: '6 कलर पैलेट चुनें, लाइट/डार्क स्लाइडर और मिक्स्ड कलर स्लाइडर से थीम बदलें, या सुरक्षित लॉगआउट करें।',
    },
    steps: {
      English: [
        'Open Profile & Settings (or click your User ID card at the top-right).',
        'Pick a palette or drag the Light/Dark & Mixed Color sliders.',
        'Click "Log Out" and confirm in the popup modal to sign out.',
      ],
      Hinglish: [
        'Profile & Settings kholein (ya top-right par apni ID par click karein).',
        'Color Palette select karein aur Light/Dark ya Mixed Color sliders move karein.',
        'Log Out karne ke liye "Log Out" dabakar popup mein confirm karein.',
      ],
      Hindi: [
        'Profile & Settings खोलें और मनपसंद कलर पैलेट या स्लाइडर सेट करें।',
        'साइन आउट करने के लिए "Log Out" दबाएं और पॉपअप में पुष्टि करें।',
      ],
    },
    aiPrompt: {
      English: 'How do I change the color palette, dark mode slider, or log out?',
      Hinglish: 'Color palette, dark slider aur logout kaise karein?',
      Hindi: 'थीम, स्लाइडर और लॉगआउट कैसे करें?',
    },
    uiPreview: (
      <div className="p-3 rounded-xl bg-fuchsia-50/70 border border-fuchsia-200 space-y-2 text-[11px]">
        <div className="flex gap-1.5">
          {['#4d2268', '#0f766e', '#e11d48', '#15803d', '#1e40af'].map((c) => (
            <span key={c} className="w-5 h-5 rounded-full border border-white shadow-xs" style={{ background: c }} />
          ))}
        </div>
        <div className="h-2 rounded-full bg-gradient-to-r from-red-400 via-emerald-400 to-purple-500" />
      </div>
    ),
  },
];

export default function HelpManualPage() {
  const navigate = useNavigate();
  const [lang, setLang] = useState('English');

  const askAi = (prompt) => {
    window.dispatchEvent(new CustomEvent('hercycle:open-ai', { detail: { prompt } }));
  };

  return (
    <PageWrapper>
      {/* Hero Banner */}
      <div className="hercycle-gradient rounded-3xl p-6 sm:p-8 text-white shadow-glow flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Interactive User Manual</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">How to Use HerCycle</h1>
          <p className="text-white/85 text-sm">
            Step-by-step visual guide for every feature in English, Hinglish, and Hindi. Stuck anywhere? Click{' '}
            <strong>Ask AI</strong> on any card or tap the Brain icon at the bottom-right!
          </p>
        </div>

        {/* Language Toggle */}
        <div className="flex items-center gap-1.5 bg-white/15 p-1.5 rounded-2xl backdrop-blur-sm self-start lg:self-center">
          {['English', 'Hinglish', 'Hindi'].map((opt) => (
            <button
              key={opt}
              onClick={() => setLang(opt)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                lang === opt ? 'bg-white text-lavender-900 shadow-sm' : 'text-white/90 hover:bg-white/15'
              }`}
            >
              {opt === 'Hindi' ? 'हिंदी' : opt}
            </button>
          ))}
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {MANUAL_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          return (
            <div key={sec.id} className="hercycle-card p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${sec.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">{sec.title[lang]}</h2>
                      <p className="text-xs text-slate-500 mt-0.5">{sec.summary[lang]}</p>
                    </div>
                  </div>
                </div>

                {/* Mini UI Diagram */}
                {sec.uiPreview}

                <ul className="space-y-2 text-sm text-slate-700">
                  {sec.steps[lang].map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-lavender-100 text-lavender-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-lavender-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => askAi(sec.aiPrompt[lang])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 text-lavender-900 text-xs font-bold transition"
                >
                  <Brain className="w-3.5 h-3.5" />
                  <span>Ask AI about this</span>
                </button>

                <button
                  onClick={() => navigate(sec.route)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl hercycle-gradient text-white text-xs font-bold shadow-xs hover:opacity-95 transition"
                >
                  <span>Open Screen</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}

        {/* AI Assistant Dedicated Card */}
        <div className="hercycle-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-lavender-100 text-lavender-700">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {lang === 'Hindi'
                    ? '8. HerCycle AI असिस्टेंट (वॉइस + चैट)'
                    : lang === 'Hinglish'
                    ? '8. HerCycle AI Assistant (Voice + Chat)'
                    : '8. HerCycle AI Assistant (Voice + Chat)'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {lang === 'Hindi'
                    ? 'नीचे दाईं ओर Brain आइकन दबाकर कभी भी वॉइस या टेक्स्ट चैट करें।'
                    : lang === 'Hinglish'
                    ? 'Bottom-right mein Brain icon dabakar English, Hindi, ya Hinglish mein voice ya text chat karein.'
                    : 'Tap the Brain icon at the bottom-right anytime for multilingual text & voice assistance.'}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl hercycle-soft-gradient border border-lavender-100 space-y-2 text-xs text-slate-700">
              <p className="font-bold text-lavender-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Voice & ChatGPT-style Features:</span>
              </p>
              <p>• Tap the Mic icon to speak in English, Hindi, or Hinglish.</p>
              <p>• Tap Listen or the Speaker toggle to hear AI replies out loud.</p>
              <p>• Click suggested navigation buttons inside chat to jump straight to any screen.</p>
            </div>
          </div>

          <button
            onClick={() => askAi('Hello HerCycle AI, what can you help me with?')}
            className="hercycle-btn-primary w-full"
          >
            <Brain className="w-4 h-4" />
            <span>Open HerCycle AI Side Panel</span>
          </button>
        </div>
      </div>
    </PageWrapper>
  );
}
