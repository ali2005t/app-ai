"use client";

import React, { useState, useEffect } from "react";
import LandingPage from "../components/LandingPage";
import Dashboard, { AppConfig } from "../components/Dashboard";
import AppBuilder from "../components/AppBuilder";
import { Language, translations } from "../utils/locales";
import { fetchUserApps, saveUserApp, auth } from "../utils/firebase";
import { onAuthStateChanged } from "firebase/auth";
import AuthModal from "../components/AuthModal";

export interface AuthenticatedUser {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
}

export default function Home() {
  // Global States
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [view, setView] = useState<"landing" | "dashboard" | "builder">("landing");
  const [lang, setLang] = useState<Language>("ar");
  const [builderInitialUrl, setBuilderInitialUrl] = useState("");
  const [appToEdit, setAppToEdit] = useState<AppConfig | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Dynamic Apps List loaded from Firebase Database/Fallback
  const [apps, setApps] = useState<AppConfig[]>([]);

  // Adjust document direction when language changes
  useEffect(() => {
    const t = translations[lang];
    document.documentElement.dir = t.dir;
    document.documentElement.lang = lang;
  }, [lang]);

  // Track Firebase live authentication state changes
  useEffect(() => {
    if (auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email || "",
            displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "User",
            photoURL: firebaseUser.photoURL || undefined,
          });
        } else {
          setUser(null);
          setApps([]);
        }
        setIsLoadingAuth(false);
      });
      return () => unsubscribe();
    } else {
      // Local Fallback checking
      const saved = localStorage.getItem("appforge_current_mock_user");
      if (saved) {
        setUser(JSON.parse(saved));
      }
      setIsLoadingAuth(false);
    }
  }, []);

  // Load user-specific applications from Firestore/Fallback on successful login
  useEffect(() => {
    if (!user) return;
    const userId = user.uid;
    async function loadApps() {
      try {
        const fetched = await fetchUserApps(userId);
        if (fetched.length > 0) {
          setApps(fetched);
        } else {
          // Initialize with a beautiful demo app in Firestore/LocalStorage under their UID
          const demoApp: AppConfig = {
            id: "demo-app-1",
            name: lang === "ar" ? "سوق الخليج | Souq Gulf" : "Gulf Souq App",
            url: "https://souqgulf.com",
            packageName: "com.souqgulf.app",
            version: "1.2.0",
            primaryColor: "#0ea5e9",
            secondaryColor: "#10b981",
            statusBarColor: "#0284c7",
            navType: "bottom",
            admobEnabled: true,
            admobBannerId: "ca-app-pub-3940256099942544/6300978111",
            admobInterstitialId: "ca-app-pub-3940256099942544/1033173712",
            firebaseEnabled: true,
            firebaseJsonUploaded: true,
            pushEnabled: true,
            status: "Ready",
            createdAt: "May 25, 2026",
          };
          await saveUserApp(userId, demoApp);
          setApps([demoApp]);
        }
      } catch (err) {
        console.error("Failed to load apps from database:", err);
      }
    }
    loadApps();
  }, [user, lang]);

  // Handle Edit Config action
  const handleEditApp = (app: AppConfig) => {
    setAppToEdit(app);
    setView("builder");
  };

  // Toggle back to create a new app safely
  const handleNewAppClick = (viewName: "landing" | "dashboard" | "builder") => {
    if (viewName === "builder") {
      setAppToEdit(null); // Clear editing mode
    }
    setView(viewName);
  };

  const handleAuthSuccess = (loggedUser: AuthenticatedUser) => {
    setUser(loggedUser);
    if (!auth) {
      localStorage.setItem("appforge_current_mock_user", JSON.stringify(loggedUser));
    }
    setView("landing");
  };

  // Graceful loading spinner while Auth checks finalize
  if (isLoadingAuth) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "#060813",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--text-light)",
        fontFamily: "var(--font-cairo)"
      }}>
        <div style={{ textAlign: "center" }}>
          <span style={{ fontSize: "3rem", display: "block", animation: "spin 2s linear infinite" }}>⚙️</span>
          <p style={{ marginTop: "1rem", color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            {lang === "ar" ? "جاري تحميل المنصة وتأمين الاتصال..." : "Loading platform and establishing secure connection..."}
          </p>
        </div>
      </div>
    );
  }

  // Force authentication login overlay if unauthenticated
  if (!user) {
    return <AuthModal lang={lang} onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <main style={{ minHeight: "100vh", position: "relative" }}>
      {/* Dynamic View Router */}
      {view === "landing" && (
        <LandingPage
          lang={lang}
          setLang={setLang}
          setView={handleNewAppClick}
          setBuilderInitialUrl={setBuilderInitialUrl}
        />
      )}

      {view === "dashboard" && (
        <Dashboard
          lang={lang}
          setView={handleNewAppClick}
          apps={apps}
          setApps={setApps}
          editApp={handleEditApp}
          user={user}
          setUser={setUser}
        />
      )}

      {view === "builder" && (
        <AppBuilder
          lang={lang}
          setView={handleNewAppClick}
          apps={apps}
          setApps={setApps}
          initialUrl={builderInitialUrl}
          setInitialUrl={setBuilderInitialUrl}
          appToEdit={appToEdit}
          setAppToEdit={setAppToEdit}
          user={user}
        />
      )}
    </main>
  );
}
