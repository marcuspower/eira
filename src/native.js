// Bundled by esbuild into www/vendor/eira-native.js.
// Exposes two small globals the app uses: EiraNative (phone features) and EiraFB (sync).
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut,
  GoogleAuthProvider, signInWithPopup, browserPopupRedirectResolver, signInWithCredential,
} from 'firebase/auth';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, onSnapshot, collection,
} from 'firebase/firestore';

const native = Capacitor.isNativePlatform();
const CHECKIN_ID = 22;
let timerQueue = Promise.resolve();

window.EiraNative = {
  isNative: native,
  platform: Capacitor.getPlatform(),
  async scheduleCheckin(hour, minute) {
    if (!native) return false;
    try {
      let p = await LocalNotifications.checkPermissions();
      if (p.display !== 'granted') p = await LocalNotifications.requestPermissions();
      if (p.display !== 'granted') return false;
      await LocalNotifications.cancel({ notifications: [{ id: CHECKIN_ID }] });
      await LocalNotifications.schedule({
        notifications: [{
          id: CHECKIN_ID,
          title: 'Night check-in',
          body: "Close the day in Eira: kharcha, journal and tomorrow's plan.",
          schedule: { on: { hour, minute }, allowWhileIdle: true },
        }],
      });
      return true;
    } catch (e) {
      console.warn('Check-in reminder not scheduled', e);
      return false;
    }
  },
  async cancelCheckin() {
    if (!native) return;
    try { await LocalNotifications.cancel({ notifications: [{ id: CHECKIN_ID }] }); } catch (e) { /* nothing scheduled */ }
  },
  // Schedule reminders: replaces every pending block reminder (ids 100000-199999) with `list`.
  // list: [{ id, title, body, at }] where `at` is a time in ms.
  async syncBlocks(list) {
    if (!native) return false;
    try {
      let p = await LocalNotifications.checkPermissions();
      if (p.display !== 'granted' && list.length) p = await LocalNotifications.requestPermissions();
      const pend = await LocalNotifications.getPending();
      const old = (pend.notifications || []).filter((n) => n.id >= 100000 && n.id < 200000).map((n) => ({ id: n.id }));
      if (old.length) await LocalNotifications.cancel({ notifications: old });
      if (p.display !== 'granted' || !list.length) return false;
      await LocalNotifications.schedule({
        notifications: list.slice(0, 60).map((n) => ({
          id: n.id, title: n.title, body: n.body,
          schedule: { at: new Date(n.at), allowWhileIdle: true },
          extra: { eira: 'block' },
        })),
      });
      return true;
    } catch (e) {
      console.warn('Block reminders not scheduled', e);
      return false;
    }
  },
  // Focus timer end notifications. cancelIds: ids to drop. add: [{ id, title, body, at }], `at` in ms.
  // Calls run one after another, so a quick start + pause can't leave a stale notification behind.
  syncTimer(cancelIds, add) {
    if (!native) return Promise.resolve(false);
    timerQueue = timerQueue.then(async () => {
      if (cancelIds.length) await LocalNotifications.cancel({ notifications: cancelIds.map((id) => ({ id })) });
      if (!add.length) return true;
      let p = await LocalNotifications.checkPermissions();
      if (p.display !== 'granted') p = await LocalNotifications.requestPermissions();
      if (p.display !== 'granted') return false;
      await LocalNotifications.schedule({
        notifications: add.map((n) => ({
          id: n.id, title: n.title, body: n.body,
          schedule: { at: new Date(n.at), allowWhileIdle: true },
          extra: { eira: 'timer' },
        })),
      });
      return true;
    }).catch((e) => { console.warn('Timer notification not scheduled', e); return false; });
    return timerQueue;
  },
  onBack(fn) { if (native) App.addListener('backButton', fn); },
  onResume(fn) { if (native) App.addListener('resume', fn); },
  exit() { if (native) App.minimizeApp(); },
};

let app, auth, db;
window.EiraFB = {
  ready: false,
  init(cfg) {
    if (app) return true;
    app = initializeApp(cfg);
    auth = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      ...(native ? {} : { popupRedirectResolver: browserPopupRedirectResolver }),
    });
    db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
    this.ready = true;
    return true;
  },
  onUser(cb) { return onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, email: u.email } : null)); },
  signIn: (e, p) => signInWithEmailAndPassword(auth, e, p),
  signUp: (e, p) => createUserWithEmailAndPassword(auth, e, p),
  reset: (e) => sendPasswordResetEmail(auth, e),
  canGoogle: true,
  async signInGoogle() {
    if (native) {
      // Phone: the Android Google account picker gives an ID token; Firebase JS signs in with it.
      let r;
      try {
        r = await FirebaseAuthentication.signInWithGoogle({ skipNativeAuth: true });
      } catch (e) {
        const m = String((e && e.message) || e);
        if (/cancel/i.test(m)) e.code = 'auth/popup-closed-by-user';
        else if (/no credentials|no account/i.test(m)) e.code = 'auth/no-google-account';
        throw e;
      }
      const idToken = r && r.credential && r.credential.idToken;
      if (!idToken) throw Object.assign(new Error('Google did not return a sign-in token'), { code: 'auth/no-token' });
      return signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
    }
    const p = new GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    // Popup only: the redirect flow silently fails in browsers that block third-party storage.
    return signInWithPopup(auth, p, browserPopupRedirectResolver);
  },
  async signOut() {
    if (native) { try { await FirebaseAuthentication.signOut(); } catch (e) { /* not signed in natively */ } }
    return signOut(auth);
  },
  put: (path, data) => setDoc(doc(db, path), data),
  watchDoc: (path, cb, err) => onSnapshot(doc(db, path), { includeMetadataChanges: false },
    (s) => cb(s.exists() ? s.data() : null, s.metadata), err),
  watchCol: (path, cb, err) => onSnapshot(collection(db, path),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() })), s.metadata), err),
};
