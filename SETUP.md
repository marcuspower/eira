# Eira setup guide

You do steps 1 to 6 once, about 20 minutes in total. After that, updates are one tap (see "Updating Eira" at the end).

---

## 1. Put the code on GitHub

1. Go to https://github.com/new
2. Repository name: `eira`. Choose **Public**.
   - Public is needed for two free things: the laptop version (GitHub Pages) and update checks inside the app.
   - No personal data is in the code. Your tasks, money and journal live on your phone and in your own Firebase.
3. Don't tick "Add a README". Click **Create repository**.
4. Open PowerShell in this folder (`projects/2026-11-28_eira-app`) and run these, replacing `YOUR-USERNAME`:

```powershell
git remote add origin https://github.com/YOUR-USERNAME/eira.git
```

```powershell
git push -u origin main
```

A GitHub login window may pop up the first time. Sign in.

## 2. Add your signing key (so updates install over the old app)

1. On GitHub, open your `eira` repo, then **Settings → Secrets and variables → Actions → New repository secret**.
2. Name: `EIRA_SIGNING`
3. Value: open `keys/github-secret-EIRA_SIGNING.txt` in this folder, copy **everything** in it, and paste.
4. Click **Add secret**.

Back up the whole `keys` folder (Google Drive is fine). If you lose it, future updates can't install over the old app.

## 3. Turn on the laptop version

Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## 4. Build the app

1. Open the **Actions** tab, then **Build Eira**, then **Run workflow**.
2. Wait about 6 to 8 minutes for the green tick.
3. Open the repo's **Releases** (right side of the repo page). Under **Eira 1.x**, download `eira.apk`.

If anything goes red, open the failed step, copy the error and send it to Claude.

## 5. Install on your phone

1. Open https://github.com/YOUR-USERNAME/eira/releases/latest on your phone and tap `eira.apk`.
2. Android asks to allow installs from Chrome (or your file manager). Turn on **Allow from this source**, go back, and tap **Install**.
3. If Play Protect warns you, tap **More details → Install anyway**. That's normal for your own app.
4. Open Eira. Allow notifications when asked; that's the 10 PM check-in reminder.

## 6. Sync between phone and laptop (Firebase, free)

1. Go to https://console.firebase.google.com and click **Create a project**. Name it `eira`. Turn **off** Google Analytics.
2. **Build → Authentication → Get started → Email/Password → Enable → Save.**
3. **Build → Firestore Database → Create database.** Location: `asia-south1 (Mumbai)`. Start in **production mode**.
4. Open the **Rules** tab, replace everything with this and click **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

5. Click the **gear → Project settings**. Under "Your apps", click the **</>** (Web) icon. Nickname `eira`, then **Register app**. You'll see a block like `const firebaseConfig = { apiKey: "...", ... }`.
6. Put that config into Eira. Pick one:
   - **Easiest:** on GitHub, open `www/config.js`, click the pencil, fill in the six values, and **Commit changes**. A new build starts. Install it (step 5) and every device has sync built in.
   - **Or** in Eira go to **Settings → Sync**, paste the whole block and tap **Save**. You do this once on the phone and once on the laptop.
7. In Eira go to **Settings → Sync**, type your email and a password, and tap **Create account**. On your other device, use **Sign in** with the same email and password.

## 7. Gemini (AI)

1. Go to https://aistudio.google.com/apikey and click **Create API key**.
2. In Eira go to **Settings → AI**, paste the key and tap **Save**. It checks the key and picks a model.
3. The key stays only on that device. Do it once on the phone and once on the laptop.

## 8. Laptop

Open `https://YOUR-USERNAME.github.io/eira/` in Chrome or Edge. Click the **install** icon in the address bar to get Eira as an app window, then sign in (step 6).

## Bring over data from the Claude preview link (optional)

1. On the old Claude link, go to **Settings → Backup → Export**.
2. On the laptop app, go to **Settings → Restore → Import**.
3. If sync is on, it then shows up on your phone too.

---

## Updating Eira

1. Tell Claude what to change. Claude edits the code here and commits it.
2. Push it. Either you run `git push` in this folder, or Claude runs it if you say so.
3. GitHub builds the new APK in about 7 minutes.
4. **Phone:** Eira shows "Eira 1.x is ready". Tap **Download**, then tap the file, then **Update**. You can also use **Settings → App → Check for update**. Your data stays.
5. **Laptop:** it updates by itself the next time you open it.

You can also edit a file directly on GitHub (pencil icon). Every commit to `main` builds a new version.

## Sharing a payment to Eira

In GPay, PhonePe, Paytm or your SMS app, open a payment, tap **Share** and pick **Eira**. Eira opens with the amount, name and category filled in. Check it and tap **Add expense**. Screenshots work too, using Gemini.
