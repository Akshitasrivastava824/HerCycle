# HerCycle – Poori Kahani (Bilkul Aasan Hinglish Mein)

Ye document tumhare poore **HerCycle** project ko bilkul zero se samjhane ke liye hai — bina kisi mushkil technical word ke!

---

## 1. Sabse Pehle: Ye App Kaam Kaise Karta Hai?

Socho ek restaurant hai:
1. **Frontend (React.js):** Ye restaurant ka **Menu aur Table** hai — jo user ko screen par dikhta hai (buttons, calendar, colors, AI chat).
2. **Backend (Java Spring Boot):** Ye **Kitchen** hai — jab user button dabata hai, toh saara kaam (login check karna, next period date calculate karna, AI se baat karna) yahan hota hai.
3. **Database (PostgreSQL):** Ye **Store Room** hai — jahan har user ka account, period dates, aur symptoms hamesha ke liye save rehte hain.

---

## 2. Backend (`D:\Piru\backend`) – Kis Folder Mein Kya Hai?

Backend Java 17 aur Spring Boot par bana hai. Iske andar 5 main folders hain:

1. **`entity/` (Database ki Tables):**
   - `User.java` -> User ka naam, email, password, Google ID save karta hai.
   - `PeriodRecord.java` -> Period kab start hua, kab khatam hua, kitne din chala, aur agli expected date kya hai.
   - `DailySymptomRecord.java` -> Roz ka pain level (No Pain se Very Severe) aur symptoms (cramps, headache, etc.).
   - `CycleHistory.java` -> Har cycle ka poora record.
   - `UserActivityLog.java` -> User ne kab login kiya, kab logout kiya, kab kya record add kiya.

2. **`repository/` (Database se Baat Karne Wale):**
   - Ye files database se data laati aur save karti hain (bina lamba SQL likhe).

3. **`service/` (Asli Dimag):**
   - Yahan saari calculation hoti hai — jaise average cycle length nikalna, agli period date guess karna, aur Gemini AI ko sawal bhejna.

4. **`controller/` (Darwaze / APIs):**
   - Jab frontend `/api/...` par koi request bhejta hai, toh Controller usko pakad ke Service ko deta hai aur jawab wapas bhejta hai.

5. **`security/` (Tala-Chabi):**
   - `SecurityConfig.java` -> Decide karta hai ki kaunsi chiz bina login ke khulegi aur kaunsi sirf login ke baad.
   - JWT Token -> Har user ko login ke baad ek secret pass milta hai, taaki ek user dusre ka data kabhi na dekh sake.

6. **`application.properties` (Settings File):**
   - Isme database ka password (`70523`), Google Login ki ID/Secret, aur Gemini AI ki key rakhi hai.

---

## 3. Frontend (`D:\Piru\frontend`) – Screen Par Kya-Kya Hai?

Frontend React.js par bana hai:
- **`src/services/api.js`:** Ye frontend ko backend se jodta hai (`https://hercycle.65.0.139.241.sslip.io/api`).
- **`LoginPage.jsx` & `RegisterPage.jsx`:** Account banane, Email se login karne, aur **Continue with Google** karne ke liye.
- **`DashboardPage.jsx`:** Home screen jahan current cycle day, last period, next predicted period, aur quick buttons dikhte hain.
- **`PeriodTrackerPage.jsx`:** Period add, edit, aur delete karne ke liye.
- **`SymptomsPage.jsx`:** Pain scale aur symptoms select karke save karne ke liye.
- **`CalendarPage.jsx`:** Color-coded calendar (pink = period, lavender = predicted, etc.).
- **`SearchPage.jsx`:** Mahine, saal, pain, ya symptom ke hisab se purana record dhundhne ke liye.
- **`AnalyticsPage.jsx`:** Charts aur graphs dekhne ke liye.
- **`ProfilePage.jsx`:** Theme colors badalne, dark/light slider use karne, aur logout karne ke liye.
- **HerCycle AI:** Side mein khulne wala ChatGPT jaisa assistant jo Hindi, English, Hinglish mein baat karta hai, voice chat karta hai, aur **Full AI Control** on karne par chat se hi tumhara data save kar deta hai!

---

## 4. Database Setup (PostgreSQL)

- Humne PostgreSQL mein **`hercycle_db`** naam ka database banaya aur password **`70523`** rakha.
- `database/hercycle_schema.sql` file run karke 6 tables banayi: `users`, `period_records`, `daily_symptom_records`, `daily_symptom_items`, `cycle_histories`, `user_activity_logs`.

---

## 5. Google Cloud Console Mein Kya Kiya?

1. **Google Login ke liye:**
   - **OAuth Consent Screen -> Audience -> Publish App** kiya taaki duniya ka koi bhi insaan Google se login kar sake (sirf hum nahi).
   - **Credentials** mein **HerCycle Web** client banaya aur **Authorized redirect URIs** mein ye daala:
     - Local ke liye: `http://localhost:8080/login/oauth2/code/google`
     - Live AWS server ke liye: `https://hercycle.65.0.139.241.sslip.io/login/oauth2/code/google`
2. **AI ke liye:**
   - Gemini API Key banayi aur `application.properties` mein daali.

---

## 6. AWS EC2 Par Live Kaise Kiya? (Har Command ka Matlab)

Humne AWS ka free Ubuntu server (`65.0.139.241`) liya aur uspe ye sab kiya:

1. **Zaroori softwares install kiye:**
   - `sudo apt install -y openjdk-17-jre-headless postgresql postgresql-contrib nginx`
   - Matlab: Java (backend chalane ke liye), PostgreSQL (database ke liye), aur Nginx (website ko `https://` par chalane ke liye) install kiye.
2. **Swapfile (Extra RAM) banayi:**
   - `sudo fallocate -l 1500M /swapfile`
   - Matlab: Free server mein sirf 1 GB RAM hoti hai, isliye 1.5 GB ki nakli RAM banayi taaki build karte time server hang na ho.
3. **GitHub se code uthaya aur Database banaya:**
   - `git clone https://github.com/Akshitasrivastava824/HerCycle.git`
   - `sudo -u postgres psql -d hercycle_db -f HerCycle/database/hercycle_schema.sql`
4. **Backend start kiya:**
   - `mvn package -DskipTests` -> Backend ki `.jar` file banayi.
   - `nohup java -Xmx512m -jar target/hercycle-backend-1.0.0.jar > ~/hercycle.log 2>&1 &` -> Backend ko background mein hamesha ke liye chalu kar diya.
5. **AWS Security Group mein darwaze khole:**
   - Ports `80` (HTTP), `443` (HTTPS), aur `8080` open kiye taaki internet se log connect kar sakein.
6. **Free HTTPS (`https://hercycle.65.0.139.241.sslip.io`) lagaya:**
   - College Wi-Fi bina `https://` wali site block kar raha tha, isliye humne `sslip.io` domain aur **Certbot** se free SSL lock (`https://`) lagaya.
   - Nginx ko bataya ki `/` par React website dikhaye aur `/api` ya `/oauth2/authorization` ko Java backend par bheje.

### Kya-Kya Dikkatein Aayin & Kaise Theek Kiya?
- **Phone par login nahi ho raha tha:** Kyunki Android app `https://localhost` se aata hai -> Backend mein `https://localhost` ko allow kiya.
- **College Wi-Fi par site block thi:** Fortinet firewall `sslip.io` ko block karta hai -> Mobile Data (5G) par chalaya toh mast chal gaya.
- **Google Login mein `redirect_uri_mismatch`:** Spring Boot `https` ki jagah `http` bhej raha tha -> `server.forward-headers-strategy=framework` add karke fix kiya.
- **Google Login `:8080` par ja raha tha:** EC2 par `.env.production` nahi tha -> `.env.production` add karke `npm run build` kiya.
- **`/oauth2/callback` par 500 error:** Nginx usko backend bhej raha tha -> Nginx mein `oauth2` ko `oauth2/authorization` kiya taaki callback React par jaye.

---

## 7. Website ko Android App (`.apk` / `.aab`) Kaise Banaya?

1. **Capacitor** install kiya (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`) — ye React website ko Android App ke dabbe mein band kar deta hai.
2. `capacitor.config.json` mein `"server": { "url": "https://hercycle.65.0.139.241.sslip.io" }` daala taaki app seedha live server se chale.
3. **Android Studio** mein `D:\Piru\frontend\android` khola:
   - **Phone par install karne ke liye:** **Build -> Generate App Bundles or APKs -> Generate APKs** -> `app-debug.apk` mili, jise WhatsApp se phone par bhej kar install kiya!
   - **Play Store par dalne ke liye:** **Build -> Generate Signed App Bundle or APK... -> Android App Bundle** se `.aab` file banti hai.

---

## 8. Apne Laptop par Locally Run Karne ke Commands (PowerShell)

**PowerShell 1 (Backend ke liye):**
```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.11'
cd D:\Piru\backend
& 'C:\Program Files\Apache NetBeans\java\maven\bin\mvn.cmd' spring-boot:run
```

**PowerShell 2 (Frontend ke liye):**
```powershell
cd D:\Piru\frontend
npm run dev
```
Fir browser mein **`http://localhost:5173`** khol lo! 💜
