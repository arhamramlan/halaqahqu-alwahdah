import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/**
 * ISI KREDENSIAL FIREBASE PROYEK ANDA DI SINI SEBELUM UPLOAD KE GITHUB
 * Dapatkan dari: Firebase Console -> Project Settings -> General -> Your apps (Web)
 */
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

const STORAGE_KEY = "halaqahqu_alwahdah_fb_config";

export function getStoredFirebaseConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.warn("Gagal membaca konfigurasi tersimpan:", err);
  }
  return DEFAULT_FIREBASE_CONFIG;
}

export function saveFirebaseConfig(configObj) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(configObj));
}

export function clearFirebaseConfig() {
  localStorage.removeItem(STORAGE_KEY);
}

const activeConfig = getStoredFirebaseConfig();
export const isFirebaseConfigured = Boolean(activeConfig.apiKey && activeConfig.projectId);

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(activeConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.error("Inisialisasi Firebase gagal:", error);
  }
}

export { app, auth, db };
