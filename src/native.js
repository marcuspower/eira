// Bundled by esbuild into www/vendor/eira-native.js.
// Exposes two small globals the app uses: EiraNative (phone features) and EiraFB (sync).
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut,
  GoogleAuthProvider, signInWithPopup, signInWithRedirect, browserPopupRedirectResolver,
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, onSnapshot, collection,
} from 'firebase/firestore';

const native = Capacitor.isNativePlatform();
const CHECKIN_ID = 22;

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
  // Google sign-in works on the web. The phone app needs a native Google plugin (not set up yet).
  canGoogle: !native,
  async signInGoogle() {
    const p = new GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    try {
      return await signInWithPopup(auth, p, browserPopupRedirectResolver);
    } catch (e) {
      const c = e && e.code;
      if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') {
        return signInWithRedirect(auth, p, browserPopupRedirectResolver);
      }
      throw e;
    }
  },
  signOut: () => signOut(auth),
  put: (path, data) => setDoc(doc(db, path), data),
  watchDoc: (path, cb, err) => onSnapshot(doc(db, path), { includeMetadataChanges: false },
    (s) => cb(s.exists() ? s.data() : null, s.metadata), err),
  watchCol: (path, cb, err) => onSnapshot(collection(db, path),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() })), s.metadata), err),
};
