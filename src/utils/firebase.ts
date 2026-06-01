import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, getDocs, deleteDoc, query, orderBy, addDoc, getDoc } from "firebase/firestore";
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

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    console.log("🔥 AppForge AI: Connected to cloud Firebase Firestore successfully!");
  } catch (error) {
    console.error("🔥 AppForge AI: Error initializing Firebase client: ", error);
  }
} else {
  console.warn(
    "⚠️ AppForge AI: Firebase credentials not set in environment (.env.local). Activating resilient LocalStorage Database Fallback!"
  );
}

// Simulated User ID (standard for MVP/Anonymous sandbox)
const DEFAULT_USER_ID = "anonymous_sandbox_user";

// Local Storage Fallback simulated database helpers
const getLocalApps = (): AppConfig[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem("appforge_apps");
  return stored ? JSON.parse(stored) : [];
};

const saveLocalApps = (apps: AppConfig[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("appforge_apps", JSON.stringify(apps));
  }
};

// Database APIs exported to components
export async function fetchUserApps(): Promise<AppConfig[]> {
  if (db) {
    try {
      const q = collection(db, "users", DEFAULT_USER_ID, "apps");
      const querySnapshot = await getDocs(q);
      const fetchedApps: AppConfig[] = [];
      querySnapshot.forEach((docSnap) => {
        fetchedApps.push({ id: docSnap.id, ...docSnap.data() } as AppConfig);
      });
      return fetchedApps;
    } catch (e) {
      console.error("Error fetching apps from Firestore, falling back to LocalStorage:", e);
      return getLocalApps();
    }
  } else {
    // Return Local Storage Mock
    return getLocalApps();
  }
}

export async function saveUserApp(appConfig: AppConfig): Promise<boolean> {
  if (db) {
    try {
      const appRef = doc(db, "users", DEFAULT_USER_ID, "apps", appConfig.id);
      // Remove undefined optional values to keep Firestore happy
      const cleanApp = JSON.parse(JSON.stringify(appConfig));
      await setDoc(appRef, cleanApp, { merge: true });
      return true;
    } catch (e) {
      console.error("Error saving app to Firestore, falling back to LocalStorage:", e);
      const local = getLocalApps();
      const exists = local.some(a => a.id === appConfig.id);
      const updated = exists ? local.map(a => (a.id === appConfig.id ? appConfig : a)) : [appConfig, ...local];
      saveLocalApps(updated);
      return true;
    }
  } else {
    // Local Storage save
    const local = getLocalApps();
    const exists = local.some(a => a.id === appConfig.id);
    const updated = exists ? local.map(a => (a.id === appConfig.id ? appConfig : a)) : [appConfig, ...local];
    saveLocalApps(updated);
    return true;
  }
}

export async function deleteUserApp(appId: string): Promise<boolean> {
  if (db) {
    try {
      const appRef = doc(db, "users", DEFAULT_USER_ID, "apps", appId);
      await deleteDoc(appRef);
      return true;
    } catch (e) {
      console.error("Error deleting app from Firestore, falling back to LocalStorage:", e);
      const local = getLocalApps();
      saveLocalApps(local.filter(a => a.id !== appId));
      return true;
    }
  } else {
    const local = getLocalApps();
    saveLocalApps(local.filter(a => a.id !== appId));
    return true;
  }
}

export async function logBroadcastNotification(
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
      const logsRef = collection(db, "users", DEFAULT_USER_ID, "notifications");
      await addDoc(logsRef, notifRecord);
      return true;
    } catch (e) {
      console.error("Error logging notification to Firestore:", e);
      return true;
    }
  } else {
    // Local Storage mock archive logging
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("appforge_notifications");
      const list = stored ? JSON.parse(stored) : [];
      list.push(notifRecord);
      localStorage.setItem("appforge_notifications", JSON.stringify(list));
    }
    return true;
  }
}
