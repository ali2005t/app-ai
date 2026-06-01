import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, getDocs, deleteDoc, addDoc } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { AppConfig } from "../components/Dashboard";

// Firebase Configurations template
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if credentials are fully configured
const isFirebaseConfigured =
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

let app;
let db: any = null;
let auth: any = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    auth = getAuth(app); // Live Firebase Auth
    console.log("🔥 AppForge AI: Connected to cloud Firebase Firestore & Authentication successfully!");
  } catch (error) {
    console.error("🔥 AppForge AI: Error initializing Firebase client: ", error);
  }
} else {
  console.warn(
    "⚠️ AppForge AI: Firebase credentials not set in environment (.env.local). Activating resilient LocalStorage Auth & Database Fallback!"
  );
}

// Local Storage Fallback simulated database helpers
const getLocalApps = (userId: string): AppConfig[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(`appforge_apps_${userId}`);
  return stored ? JSON.parse(stored) : [];
};

const saveLocalApps = (userId: string, apps: AppConfig[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(`appforge_apps_${userId}`, JSON.stringify(apps));
  }
};

// Database APIs exported to components using the dynamic User UID
export async function fetchUserApps(userId: string): Promise<AppConfig[]> {
  if (db) {
    try {
      const q = collection(db, "users", userId, "apps");
      const querySnapshot = await getDocs(q);
      const fetchedApps: AppConfig[] = [];
      querySnapshot.forEach((docSnap) => {
        fetchedApps.push({ id: docSnap.id, ...docSnap.data() } as AppConfig);
      });
      return fetchedApps;
    } catch (e) {
      console.error("Error fetching apps from Firestore, falling back to LocalStorage:", e);
      return getLocalApps(userId);
    }
  } else {
    // Return Local Storage Mock
    return getLocalApps(userId);
  }
}

export async function saveUserApp(userId: string, appConfig: AppConfig): Promise<boolean> {
  if (db) {
    try {
      const appRef = doc(db, "users", userId, "apps", appConfig.id);
      // Remove undefined optional values to keep Firestore happy
      const cleanApp = JSON.parse(JSON.stringify(appConfig));
      await setDoc(appRef, cleanApp, { merge: true });
      return true;
    } catch (e) {
      console.error("Error saving app to Firestore, falling back to LocalStorage:", e);
      const local = getLocalApps(userId);
      const exists = local.some(a => a.id === appConfig.id);
      const updated = exists ? local.map(a => (a.id === appConfig.id ? appConfig : a)) : [appConfig, ...local];
      saveLocalApps(userId, updated);
      return true;
    }
  } else {
    // Local Storage save
    const local = getLocalApps(userId);
    const exists = local.some(a => a.id === appConfig.id);
    const updated = exists ? local.map(a => (a.id === appConfig.id ? appConfig : a)) : [appConfig, ...local];
    saveLocalApps(userId, updated);
    return true;
  }
}

export async function deleteUserApp(userId: string, appId: string): Promise<boolean> {
  if (db) {
    try {
      const appRef = doc(db, "users", userId, "apps", appId);
      await deleteDoc(appRef);
      return true;
    } catch (e) {
      console.error("Error deleting app from Firestore, falling back to LocalStorage:", e);
      const local = getLocalApps(userId);
      saveLocalApps(userId, local.filter(a => a.id !== appId));
      return true;
    }
  } else {
    const local = getLocalApps(userId);
    saveLocalApps(userId, local.filter(a => a.id !== appId));
    return true;
  }
}

export async function logBroadcastNotification(
  userId: string,
  appId: string,
  appName: string,
  title: string,
  message: string
): Promise<boolean> {
  const notifRecord = {
    appId,
    appName,
    title,
    message,
    sentAt: new Date().toISOString(),
  };

  if (db) {
    try {
      const logsRef = collection(db, "users", userId, "notifications");
      await addDoc(logsRef, notifRecord);
      return true;
    } catch (e) {
      console.error("Error logging notification to Firestore:", e);
      return true;
    }
  } else {
    // Local Storage mock archive logging
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(`appforge_notifications_${userId}`);
      const list = stored ? JSON.parse(stored) : [];
      list.push(notifRecord);
      localStorage.setItem(`appforge_notifications_${userId}`, JSON.stringify(list));
    }
    return true;
  }
}

// Export Auth Client
export { auth };
export { GoogleAuthProvider, signInWithPopup, signOut };
