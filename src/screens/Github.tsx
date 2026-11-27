import { useState } from "react";
import { GitBranch, Copy, Check, Download, FolderTree, Hammer, FileCheck2, TriangleAlert } from "lucide-react";

export const BUILD_YML = `name: Android Build CI

on:
  push:
    branches: [ "main", "master" ]

  pull_request:
    branches: [ "main", "master" ]

jobs:
  build:
    name: Build Android APK
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'zulu'
          cache: gradle

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4

      - name: Make gradlew executable
        run: chmod +x gradlew || true

      - name: Generate debug.keystore if missing
        run: |
          if [ ! -f debug.keystore ]; then
            keytool -genkey -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
          fi

      - name: Build Debug APK
        run: |
          gradle assembleDebug --stacktrace --no-daemon --no-configuration-cache || \\
          (sleep 5 && gradle assembleDebug --stacktrace --no-daemon --no-configuration-cache)

      - name: Verify APK exists
        run: test -f app/build/outputs/apk/debug/app-debug.apk

      - name: Upload Debug APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: smartcamera-APK
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`;

const TREE = `premium-prayer-android/
├── .github/workflows/build.yml   ← GitHub Actions (APK خارجي)
├── settings.gradle.kts
├── build.gradle.kts
├── gradle.properties
├── gradle/libs.versions.toml
├── gradlew + gradle/wrapper/
└── app/
    ├── build.gradle.kts
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/com/premium/prayertimes/
        │   ├── MainActivity.kt · PrayerApp.kt
        │   ├── data/ (Room + DataStore)
        │   ├── domain/engine/ (Adhan + Qibla + Hijri)
        │   ├── presentation/ (Compose screens + theme)
        │   ├── service/ (Alarm + Receiver + Boot)
        │   ├── location/ · navigation/ · di/
        └── res/ (values, drawable, fonts)`;

export default function Github({ lang, dark }: { lang: string; dark: boolean }) {
  const ar = lang === "ar";
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(BUILD_YML); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* noop */ }
  };
  const card = dark ? "emerald-card gold-border" : "bg-white border border-[#12483D]/10";
  return (
    <div className="anim-fadeUp space-y-3">
      <div className={`rounded-3xl p-5 text-center ${card} shadow-xl relative overflow-hidden`}>
        <div className="pattern-bg absolute inset-0 opacity-50" />
        <div className="relative">
          <span className="gold-btn mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"><GitBranch className="h-7 w-7" /></span>
          <h3 className={`mt-2 font-head text-lg font-black ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "بناء APK عبر GitHub Actions" : "APK via GitHub Actions"}</h3>
          <span className="mx-auto mt-2 inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-black text-amber-300"><TriangleAlert className="h-3.5 w-3.5" /> PENDING — AWAITING GITHUB ACTIONS</span>
          <p className={`mx-auto mt-2 max-w-[340px] text-[11px] leading-relaxed ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>
            {ar ? "لا يُبنى APK داخل هذه الصفحة. ارفع مشروع الأندرويد إلى GitHub وسيبنيه الـ Runner السحابي تلقائياً ثم حمّله من Artifacts." : "APK builds only on GitHub cloud runner after you push."}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a href="./premium-prayer-android.zip" download className="gold-btn flex items-center justify-center gap-1 rounded-2xl py-3 font-head text-xs font-black"><Download className="h-4 w-4" /> {ar ? "تحميل مشروع الأندرويد ZIP" : "Download Android ZIP"}</a>
            <button onClick={copy} className={`flex items-center justify-center gap-1 rounded-2xl py-3 font-head text-xs font-black ${dark ? "bg-black/30 text-[#D6B56D] gold-border-soft" : "bg-[#F5F0E5] text-[#12483D] border border-[#12483D]/15"}`}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? (ar ? "تم النسخ" : "Copied") : "build.yml"}
            </button>
          </div>
        </div>
      </div>

      <div className={`rounded-3xl p-4 ${card} shadow`}>
        <h4 className={`flex items-center gap-2 font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><Hammer className="h-4 w-4 text-[#D6B56D]" /> {ar ? "خطوات الرفع اليدوي (3 دقائق)" : "Manual upload steps"}</h4>
        <ol className={`mt-2 space-y-2 text-xs leading-relaxed ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/80"}`}>
          <li className="flex gap-2"><span className="gold-btn flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black">1</span>{ar ? "حمّل ملف ZIP وفك ضغطه، ثم أنشئ مستودعاً جديداً على GitHub وارفع كل الملفات إلى فرع main." : "Download ZIP, extract, create a new GitHub repo and push all files to main."}</li>
          <li className="flex gap-2"><span className="gold-btn flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black">2</span>{ar ? "بعد الـ Push يعمل Workflow المسمى Android Build CI تلقائياً (JDK 17 + assembleDebug)." : "Push triggers the Android Build CI workflow automatically."}</li>
          <li className="flex gap-2"><span className="gold-btn flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black">3</span>{ar ? "من صفحة المستودع: Actions ← Android Build CI ← آخر تشغيل ناجح ← Artifacts ← smartcamera-APK." : "Repo → Actions → Android Build CI → Artifacts → smartcamera-APK."}</li>
        </ol>
        <div className="mt-2 flex items-center gap-2 rounded-2xl bg-sky-500/10 p-2.5 text-[11px] text-sky-200">
          <FileCheck2 className="h-4 w-4 shrink-0" />
          <span className={dark ? "" : "!text-sky-900"}>{ar ? "اسم الـ Artifact ثابت: smartcamera-APK والمسار app/build/outputs/apk/debug/app-debug.apk — لا تغيّرهما." : "Artifact name: smartcamera-APK — keep it unchanged."}</span>
        </div>
      </div>

      <div className={`rounded-3xl p-4 ${card} shadow`}>
        <h4 className={`flex items-center gap-2 font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><FolderTree className="h-4 w-4 text-[#D6B56D]" /> premium-prayer-android/</h4>
        <pre className={`nice-scroll mt-2 overflow-x-auto rounded-2xl p-3 text-[10px] leading-relaxed ${dark ? "bg-black/40 text-[#B8C9BE]" : "bg-[#082C26] text-[#B8C9BE]"}`} dir="ltr">{TREE}</pre>
      </div>

      <div className={`rounded-3xl p-4 ${card} shadow`}>
        <div className="mb-2 flex items-center justify-between">
          <h4 className={`font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`} dir="ltr">.github/workflows/build.yml</h4>
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">YAML ✓</span>
        </div>
        <pre className={`nice-scroll max-h-72 overflow-auto rounded-2xl p-3 text-[10px] leading-relaxed ${dark ? "bg-black/40 text-[#B8C9BE]" : "bg-[#082C26] text-[#B8C9BE]"}`} dir="ltr">{BUILD_YML}</pre>
      </div>
    </div>
  );
}
