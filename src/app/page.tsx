"use client";

import React, { useState, useEffect } from "react";
import LandingPage from "../components/LandingPage";
import Dashboard, { AppConfig } from "../components/Dashboard";
import AppBuilder from "../components/AppBuilder";
import { Language, translations } from "../utils/locales";
import { fetchUserApps, saveUserApp } from "../utils/firebase";

export default function Home() {
  // Global States
  const [view, setView] = useState<"landing" | "dashboard" | "builder">("landing");
  const [lang, setLang] = useState<Language>("ar");
  const [builderInitialUrl, setBuilderInitialUrl] = useState("");
  const [appToEdit, setAppToEdit] = useState<AppConfig | null>(null);

  // Dynamic Apps List loaded from Firebase Database/Fallback
  const [apps, setApps] = useState<AppConfig[]>([]);

  // Adjust document direction when language changes
  useEffect(() => {
    const t = translations[lang];
    document.documentElement.dir = t.dir;
    document.documentElement.lang = lang;
  }, [lang]);

  // Load applications from Firebase Firestore/Fallback on mount
  useEffect(() => {
    async function loadApps() {
      try {
        const fetched = await fetchUserApps();
        if (fetched.length > 0) {
          setApps(fetched);
        } else {
          // Initialize with a beautiful demo app in Firestore/LocalStorage
          const demoApp: AppConfig = {
            id: "demo-app-1",
            name: "سوق الخليج | Souq Gulf",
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
          await saveUserApp(demoApp);
          setApps([demoApp]);
        }
      } catch (err) {
        console.error("Failed to load apps from database:", err);
      }
    }
    loadApps();
  }, []);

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
        />
      )}
    </main>
  );
}
