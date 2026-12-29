// Runs after `npx cap add android` (in GitHub Actions). Adds Eira's icons, splash,
// share-to-Eira support and the version number to the generated Android project.
import { readFileSync, writeFileSync, cpSync, readdirSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const APP = 'android/app';
const RES = `${APP}/src/main/res`;
const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));

// 1. Share menu: accept text and images sent from other apps.
edit(`${APP}/src/main/AndroidManifest.xml`, (x) => {
  if (x.includes('android.intent.action.SEND')) return x;
  const filters = `
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="image/*" />
            </intent-filter>
        </activity>`;
  return x.replace('</activity>', filters);
});

// 1b. Exact alarms, so the focus timer's notification shows at its real end time (Android 13+ grants this one without asking).
edit(`${APP}/src/main/AndroidManifest.xml`, (x) => (x.includes('USE_EXACT_ALARM') ? x
  : x.replace('</manifest>', '    <uses-permission android:name="android.permission.USE_EXACT_ALARM" />\n</manifest>')));

// 2. Our MainActivity (hands shared content to the app).
const javaDir = `${APP}/src/main/java/app/eira/personal`;
mkdirSync(javaDir, { recursive: true });
cpSync('android-res/MainActivity.java', `${javaDir}/MainActivity.java`);

// 3. Icons, notification icon and colours.
for (const dir of readdirSync('android-res', { withFileTypes: true })) {
  if (dir.isDirectory()) cpSync(join('android-res', dir.name), join(RES, dir.name), { recursive: true });
}

// 4. Splash: cream background with the Eira tile, instead of the Capacitor logo.
for (const d of readdirSync(RES)) {
  const f = join(RES, d, 'splash.png');
  if (d.startsWith('drawable') && existsSync(f)) rmSync(f);
}
writeFileSync(`${RES}/drawable/splash.xml`, `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item><color android:color="#F7EFE2" /></item>
    <item android:width="96dp" android:height="96dp" android:gravity="center" android:drawable="@drawable/splash_logo" />
</layer-list>
`);
edit(`${RES}/values/styles.xml`, (x) => x.replace(
  /<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">[\s\S]*?<\/style>/,
  `<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="windowSplashScreenBackground">#F7EFE2</item>
        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>
        <item name="windowSplashScreenIconBackgroundColor">#F5B8DB</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>`));

// 5. Google sign-in: Firebase config for the phone app, and the plugin's Google libraries.
cpSync('android-res/google-services.json', `${APP}/google-services.json`);
edit('android/variables.gradle', (x) => (x.includes('rgcfaIncludeGoogle') ? x : x.replace('ext {', 'ext {\n    rgcfaIncludeGoogle = true')));

// 6. Version number, so each build installs as an update over the last one.
const code = Number(process.env.EIRA_CODE || 1);
const name = process.env.EIRA_VERSION || '1.0';
edit(`${APP}/build.gradle`, (x) => x
  .replace(/versionCode \d+/, `versionCode ${code}`)
  .replace(/versionName "[^"]*"/, `versionName "${name}"`));

console.log(`Android project patched (version ${name}, code ${code})`);
