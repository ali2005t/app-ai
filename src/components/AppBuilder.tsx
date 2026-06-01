import React, { useState, useEffect } from "react";
import styles from "./AppBuilder.module.css";
import { translations, Language } from "../utils/locales";
import { AppConfig } from "./Dashboard";
import { saveUserApp } from "../utils/firebase";

interface AppBuilderProps {
  lang: Language;
  setView: (view: "landing" | "dashboard" | "builder") => void;
  apps: AppConfig[];
  setApps: React.Dispatch<React.SetStateAction<AppConfig[]>>;
  initialUrl: string;
  setInitialUrl: (url: string) => void;
  appToEdit: AppConfig | null;
  setAppToEdit: (app: AppConfig | null) => void;
  user: { uid: string };
}

const COLOR_PRESETS = [
  { name: "Indigo Night", primary: "#6366f1", secondary: "#a855f7", status: "#4f46e5" },
  { name: "Emerald Mint", primary: "#10b981", secondary: "#14b8a6", status: "#059669" },
  { name: "Ocean Breeze", primary: "#0ea5e9", secondary: "#3b82f6", status: "#0284c7" },
  { name: "Sunset Crimson", primary: "#f43f5e", secondary: "#fb7185", status: "#e11d48" },
  { name: "Gold Ochre", primary: "#f59e0b", secondary: "#fbbf24", status: "#d97706" }
];

export default function AppBuilder({
  lang,
  setView,
  apps,
  setApps,
  initialUrl,
  setInitialUrl,
  appToEdit,
  setAppToEdit,
  user,
}: AppBuilderProps) {
  const t = translations[lang];
  const isRtl = t.dir === "rtl";

  // Form Steps
  const [activeStep, setActiveStep] = useState<"general" | "appearance" | "integrations" | "publish">("general");

  // Form Fields State
  const [url, setUrl] = useState(initialUrl || "");
  const [name, setName] = useState("");
  const [packageName, setPackageName] = useState("");
  const [version, setVersion] = useState("1.0.0");
  
  const [primaryColor, setPrimaryColor] = useState("#6366f1");
  const [secondaryColor, setSecondaryColor] = useState("#a855f7");
  const [statusBarColor, setStatusBarColor] = useState("#4f46e5");
  const [navType, setNavType] = useState<"none" | "bottom" | "drawer">("none");
  const [iconBase64, setIconBase64] = useState("");
  const [splashBase64, setSplashBase64] = useState("");

  const [admobEnabled, setAdmobEnabled] = useState(false);
  const [admobBannerId, setAdmobBannerId] = useState("ca-app-pub-3940256099942544/6300978111");
  const [admobInterstitialId, setAdmobInterstitialId] = useState("ca-app-pub-3940256099942544/1033173712");
  const [firebaseEnabled, setFirebaseEnabled] = useState(false);
  const [firebaseJsonUploaded, setFirebaseJsonUploaded] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);

  // Simulator & Build States
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showSplashPreview, setShowSplashPreview] = useState(false);
  const [showPushToast, setShowPushToast] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildProgress, setBuildProgress] = useState(0);
  const [buildStepIndex, setBuildStepIndex] = useState(0);
  const [buildCompleted, setBuildCompleted] = useState(false);

  // Populate fields if editing
  useEffect(() => {
    if (appToEdit) {
      setUrl(appToEdit.url);
      setName(appToEdit.name);
      setPackageName(appToEdit.packageName);
      setVersion(appToEdit.version);
      setPrimaryColor(appToEdit.primaryColor);
      setSecondaryColor(appToEdit.secondaryColor);
      setStatusBarColor(appToEdit.statusBarColor);
      setNavType(appToEdit.navType);
      setIconBase64(appToEdit.iconBase64 || "");
      setSplashBase64(appToEdit.iconBase64 || ""); // fallbacks
      setAdmobEnabled(appToEdit.admobEnabled);
      if (appToEdit.admobBannerId) setAdmobBannerId(appToEdit.admobBannerId);
      if (appToEdit.admobInterstitialId) setAdmobInterstitialId(appToEdit.admobInterstitialId);
      setFirebaseEnabled(appToEdit.firebaseEnabled);
      setFirebaseJsonUploaded(appToEdit.firebaseJsonUploaded);
      setPushEnabled(appToEdit.pushEnabled);
    }
  }, [appToEdit]);

  // Clean initialUrl state on mount/unmount
  useEffect(() => {
    return () => {
      setInitialUrl("");
    };
  }, []);

  // Automatic package name pre-filling when editing URL
  const handleUrlChange = (val: string) => {
    setUrl(val);
    if (!appToEdit) {
      try {
        let domain = val;
        // remove protocols
        domain = domain.replace(/^(https?:\/\/)?(www\.)?/, "");
        // remove paths/queries
        domain = domain.split("/")[0];
        // get domain segments
        const parts = domain.split(".");
        if (parts.length >= 2) {
          const namePart = parts[parts.length - 2];
          setPackageName(`com.${namePart.toLowerCase()}`);
          if (!name) {
            // capitalise first letter
            setName(namePart.charAt(0).toUpperCase() + namePart.slice(1));
          }
        }
      } catch (e) {
        // do nothing
      }
    }
  };

  // Icon upload converter
  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setIconBase64(reader.result as string);
        setSplashBase64(reader.result as string); // pre-populate splash logo too
      };
      reader.readAsDataURL(file);
    }
  };

  // Preset configuration clicker
  const applyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setPrimaryColor(preset.primary);
    setSecondaryColor(preset.secondary);
    setStatusBarColor(preset.status);
  };

  // Splash Screen playback preview
  const playSplashAnimation = () => {
    setShowSplashPreview(true);
    setTimeout(() => {
      setShowSplashPreview(false);
    }, 2500);
  };

  // Push notification dropdown preview
  const triggerPushPreview = () => {
    setShowPushToast(true);
    setTimeout(() => {
      setShowPushToast(false);
    }, 4500);
  };

  // Compilation Pipeline trigger
  const handleCompileApp = () => {
    if (!url || !name || !packageName) {
      setActiveStep("general");
      alert(isRtl ? "يرجى ملء الحقول الأساسية أولاً" : "Please fill in general details first");
      return;
    }

    setIsBuilding(true);
    setBuildProgress(0);
    setBuildStepIndex(0);
    setBuildCompleted(false);

    // Dynamic compilation stages timing
    const stepIntervals = [
      { max: 20, text: t.engineStep1, step: 0 },
      { max: 55, text: t.engineStep2, step: 1 },
      { max: 80, text: t.engineStep3, step: 2 },
      { max: 100, text: t.engineStep4, step: 3 },
    ];

    let currentVal = 0;
    const interval = setInterval(() => {
      currentVal += Math.floor(Math.random() * 5) + 3;
      if (currentVal >= 100) {
        currentVal = 100;
        setBuildProgress(100);
        setBuildStepIndex(3);
        clearInterval(interval);
        setTimeout(() => {
          setBuildCompleted(true);
        }, 800);
      } else {
        setBuildProgress(currentVal);
        const stage = stepIntervals.find(item => currentVal <= item.max);
        if (stage) {
          setBuildStepIndex(stage.step);
        }
      }
    }, 250);
  };

  // Add compiled application to user state
  const handleSaveToDashboard = async () => {
    const today = new Date().toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

    const newApp: AppConfig = {
      id: appToEdit ? appToEdit.id : Math.random().toString(36).substr(2, 9),
      name,
      url,
      packageName,
      version,
      primaryColor,
      secondaryColor,
      statusBarColor,
      navType,
      admobEnabled,
      admobBannerId: admobEnabled ? admobBannerId : undefined,
      admobInterstitialId: admobEnabled ? admobInterstitialId : undefined,
      firebaseEnabled,
      firebaseJsonUploaded: firebaseEnabled,
      pushEnabled,
      status: "Ready",
      createdAt: appToEdit ? appToEdit.createdAt : today,
      iconBase64: iconBase64 || undefined,
    };

    // Save configuration directly to live Firebase Firestore / LocalStorage Fallback
    await saveUserApp(user.uid, newApp);

    if (appToEdit) {
      setApps(apps.map(app => (app.id === appToEdit.id ? newApp : app)));
      setAppToEdit(null);
    } else {
      setApps([newApp, ...apps]);
    }

    setIsBuilding(false);
    setView("dashboard");
  };

  return (
    <div className={styles.builderContainer} style={{ direction: t.dir as any }}>
      {/* Configuration left Column */}
      <div className={styles.configPanel}>
        <div className={styles.titleArea}>
          <h1 className={styles.title}>{appToEdit ? (isRtl ? "تعديل إعدادات التطبيق" : "Edit App Configuration") : t.buildTitle}</h1>
          <p className={styles.subtitle}>{t.buildSub}</p>
        </div>

        {/* Tab Switcher */}
        <div className={styles.stepsNav}>
          <button
            className={`${styles.stepTab} ${activeStep === "general" ? styles.stepTabActive : ""}`}
            onClick={() => setActiveStep("general")}
          >
            1. {t.stepGeneral}
          </button>
          <button
            className={`${styles.stepTab} ${activeStep === "appearance" ? styles.stepTabActive : ""}`}
            onClick={() => setActiveStep("appearance")}
          >
            2. {t.stepAppearance}
          </button>
          <button
            className={`${styles.stepTab} ${activeStep === "integrations" ? styles.stepTabActive : ""}`}
            onClick={() => setActiveStep("integrations")}
          >
            3. {t.stepIntegrations}
          </button>
          <button
            className={`${styles.stepTab} ${activeStep === "publish" ? styles.stepTabActive : ""}`}
            onClick={() => setActiveStep("publish")}
          >
            4. {t.stepPublish}
          </button>
        </div>

        {/* Form Body */}
        <div className={styles.formBody}>
          {activeStep === "general" && (
            <>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>🔗 {t.fieldUrlLabel}</label>
                <input
                  type="text"
                  className={styles.formInput}
                  placeholder={t.fieldUrlPlaceholder}
                  value={url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>📝 {t.fieldNameLabel}</label>
                <input
                  type="text"
                  className={styles.formInput}
                  placeholder={t.fieldNamePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>🆔 {t.fieldPkgLabel}</label>
                <input
                  type="text"
                  className={styles.formInput}
                  placeholder={t.fieldPkgPlaceholder}
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>🔢 {t.fieldVerLabel}</label>
                <input
                  type="text"
                  className={styles.formInput}
                  placeholder={t.fieldVerPlaceholder}
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {activeStep === "appearance" && (
            <>
              {/* Launcher Icon upload */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>🖼️ {t.fieldIconLabel}</label>
                {iconBase64 ? (
                  <div className={styles.uploadPreviewRow}>
                    <img src={iconBase64} alt="App logo preview" className={styles.uploadPreviewImg} />
                    <div style={{ flex: "1" }}>
                      <span style={{ fontSize: "0.85rem", fontWeight: "bold", display: "block" }}>
                        {name || "logo.png"}
                      </span>
                      <button className={styles.btnRemoveUpload} onClick={() => setIconBase64("")}>
                        {isRtl ? "إزالة الشعار" : "Remove logo"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className={styles.uploadWrapper}>
                    <span className={styles.uploadIcon}>📥</span>
                    <span className={styles.uploadText}>
                      {isRtl ? "اسحب وأفلت أيقونة التطبيق هنا أو تصفح" : "Drag and drop app icon here or browse"}
                    </span>
                    <input
                      type="file"
                      className={styles.uploadInput}
                      accept="image/*"
                      onChange={handleIconUpload}
                    />
                  </div>
                )}
              </div>

              {/* Theme Presets */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>🎨 {isRtl ? "لوحة الألوان الجاهزة" : "Visual Theme Presets"}</label>
                <div className={styles.presetGrid}>
                  {COLOR_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      className={`${styles.presetColorCircle} ${
                        primaryColor === preset.primary ? styles.presetColorCircleActive : ""
                      }`}
                      style={{ background: preset.primary }}
                      onClick={() => applyPreset(preset)}
                      title={preset.name}
                    />
                  ))}
                </div>
              </div>

              {/* Custom Color Pickers */}
              <div className={styles.colorPickerRow}>
                <div className={styles.formGroup} style={{ flex: 1 }}>
                  <label className={styles.formLabel} style={{ fontSize: "0.8rem" }}>
                    {t.fieldPrimaryColor}
                  </label>
                  <input
                    type="color"
                    className={styles.customColorPicker}
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                  />
                </div>
                <div className={styles.formGroup} style={{ flex: 1 }}>
                  <label className={styles.formLabel} style={{ fontSize: "0.8rem" }}>
                    {t.fieldSecondaryColor}
                  </label>
                  <input
                    type="color"
                    className={styles.customColorPicker}
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                  />
                </div>
                <div className={styles.formGroup} style={{ flex: 1 }}>
                  <label className={styles.formLabel} style={{ fontSize: "0.8rem" }}>
                    {t.fieldStatusBarColor}
                  </label>
                  <input
                    type="color"
                    className={styles.customColorPicker}
                    value={statusBarColor}
                    onChange={(e) => setStatusBarColor(e.target.value)}
                  />
                </div>
              </div>

              {/* Navigation Menu Select */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>🍔 {t.fieldNavType}</label>
                <select
                  className={styles.formSelect}
                  value={navType}
                  onChange={(e) => setNavType(e.target.value as any)}
                >
                  <option value="none">{t.navTypeNone}</option>
                  <option value="bottom">{t.navTypeBottom}</option>
                  <option value="drawer">{t.navTypeDrawer}</option>
                </select>
              </div>
            </>
          )}

          {activeStep === "integrations" && (
            <>
              {/* Push notifications */}
              <div className={styles.toggleRow}>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: "bold", marginBottom: "0.25rem" }}>
                    🔔 {t.fieldPushLabel}
                  </h4>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    {isRtl ? "إرسال تنبيهات لحظية للمستخدمين" : "Broadcast instantaneous push notifications"}
                  </p>
                </div>
                <div
                  className={`${styles.toggleSwitch} ${pushEnabled ? styles.toggleSwitchActive : ""}`}
                  onClick={() => setPushEnabled(!pushEnabled)}
                >
                  <div className={styles.toggleSwitchDot} />
                </div>
              </div>

              {/* AdMob Toggle */}
              <div className={styles.toggleRow}>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: "bold", marginBottom: "0.25rem" }}>
                    💰 {t.fieldAdmobLabel}
                  </h4>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    {isRtl ? "تحقيق دخل مالي عبر عرض الإعلانات داخل التطبيق" : "Earn revenues from displaying in-app mobile ads"}
                  </p>
                </div>
                <div
                  className={`${styles.toggleSwitch} ${admobEnabled ? styles.toggleSwitchActive : ""}`}
                  onClick={() => setAdmobEnabled(!admobEnabled)}
                >
                  <div className={styles.toggleSwitchDot} />
                </div>
              </div>

              {admobEnabled && (
                <div style={{ padding: "0 1rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} style={{ fontSize: "0.8rem" }}>
                      {t.fieldAdmobBanner}
                    </label>
                    <input
                      type="text"
                      className={styles.formInput}
                      value={admobBannerId}
                      onChange={(e) => setAdmobBannerId(e.target.value)}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} style={{ fontSize: "0.8rem" }}>
                      {t.fieldAdmobInter}
                    </label>
                    <input
                      type="text"
                      className={styles.formInput}
                      value={admobInterstitialId}
                      onChange={(e) => setAdmobInterstitialId(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Firebase Toggle */}
              <div className={styles.toggleRow}>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: "bold", marginBottom: "0.25rem" }}>
                    🔥 {t.fieldFirebaseLabel}
                  </h4>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    {isRtl ? "متابعة أعداد المستخدمين والتحليلات مجاناً" : "Monitor user metrics and analytical metrics for free"}
                  </p>
                </div>
                <div
                  className={`${styles.toggleSwitch} ${firebaseEnabled ? styles.toggleSwitchActive : ""}`}
                  onClick={() => setFirebaseEnabled(!firebaseEnabled)}
                >
                  <div className={styles.toggleSwitchDot} />
                </div>
              </div>

              {firebaseEnabled && (
                <div style={{ padding: "0 1rem" }}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel} style={{ fontSize: "0.8rem" }}>
                      📄 {t.fieldFirebaseJson}
                    </label>
                    <div
                      className={styles.uploadWrapper}
                      style={{ padding: "1rem" }}
                      onClick={() => setFirebaseJsonUploaded(true)}
                    >
                      <span style={{ fontSize: "0.8rem" }}>
                        {firebaseJsonUploaded
                          ? "✅ google-services.json Uploaded"
                          : isRtl
                          ? "انقر لرفع ملف التكوين"
                          : "Click to upload google-services.json"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {activeStep === "publish" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", justifyContent: "center", alignItems: "center", textAlign: "center", padding: "2rem" }}>
              <span style={{ fontSize: "4rem", animation: "float 3s ease-in-out infinite" }}>⚡</span>
              <h3 style={{ fontSize: "1.3rem", fontWeight: "bold" }}>
                {isRtl ? "التطبيق جاهز للتجميع" : "App is Ready for Compilation"}
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: "1.5" }}>
                {isRtl
                  ? "سنقوم بربط موقعك الإلكتروني مع هوية الألوان والخيارات التي اخترتها، وتجميع كود الأندرويد واستخراج ملف APK موقّع في غضون ثوانٍ."
                  : "We will merge your URL with selected visual parameters, compile native Android packaging files, and export a signed APK package within seconds."}
              </p>
              <button
                className={`${styles.btnSimControl} ${styles.btnActionPrimary}`}
                style={{ width: "100%", padding: "1rem", borderRadius: "12px", fontSize: "1rem" }}
                onClick={handleCompileApp}
              >
                {t.btnTriggerBuild}
              </button>
            </div>
          )}
        </div>

        {/* Builder bottom footer navigation controls */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--border-glass)", paddingTop: "1.5rem" }}>
          <button
            className={styles.btnSimControl}
            onClick={() => {
              if (activeStep === "general") setView("dashboard");
              if (activeStep === "appearance") setActiveStep("general");
              if (activeStep === "integrations") setActiveStep("appearance");
              if (activeStep === "publish") setActiveStep("integrations");
            }}
          >
            ← {isRtl ? "السابق / لوحة التحكم" : "Back / Dashboard"}
          </button>

          {activeStep !== "publish" && (
            <button
              className={`${styles.btnSimControl} ${styles.btnActionPrimary}`}
              onClick={() => {
                if (activeStep === "general") setActiveStep("appearance");
                if (activeStep === "appearance") setActiveStep("integrations");
                if (activeStep === "integrations") setActiveStep("publish");
              }}
            >
              {isRtl ? "التالي" : "Next"} →
            </button>
          )}
        </div>
      </div>

      {/* Live Interactive Simulator Column */}
      <div className={styles.simulatorColumn}>
        <span className={styles.simulatorTitle}>📱 {t.simLivePreview}</span>

        <div className={styles.phoneFrame}>
          {/* Status Bar */}
          <div className={styles.phoneStatusBar} style={{ background: statusBarColor }}>
            <span>10:30 AM</span>
            <div style={{ display: "flex", gap: "0.25rem", alignItems: "center" }}>
              <span>📶</span>
              <span>🔋 98%</span>
            </div>
          </div>

          {/* Frame Screen Content Container */}
          <div className={styles.phoneContent}>
            {/* Mock Header App Bar */}
            <div className={styles.phoneHeader} style={{ background: primaryColor }}>
              {navType === "drawer" && (
                <span className={styles.hamburgerBtn} onClick={() => setDrawerOpen(!drawerOpen)}>
                  ☰
                </span>
              )}
              <div className={styles.phoneIconWrapper}>
                {iconBase64 ? (
                  <img src={iconBase64} className={styles.phoneIconImg} alt="app icon mockup" />
                ) : (
                  <span>📱</span>
                )}
              </div>
              <span className={styles.phoneAppTitle}>{name || t.fieldNamePlaceholder}</span>
            </div>

            {/* Virtual Body content */}
            <div className={styles.phoneBody}>
              {/* Hamburger drawer overlay */}
              {navType === "drawer" && (
                <div className={`${styles.phoneSideDrawer} ${drawerOpen ? styles.phoneSideDrawerActive : ""}`}>
                  <div className={`${styles.drawerItem} ${styles.drawerItemActive}`}>🏠 {t.simMockHome}</div>
                  <div className={styles.drawerItem}>📁 {t.simMockCategories}</div>
                  <div className={styles.drawerItem}>🛒 {t.simMockCart}</div>
                  <div className={styles.drawerItem}>👤 {t.simMockAccount}</div>
                </div>
              )}

              {/* Web Page Frame Mockup */}
              <div className={styles.phoneWebMock}>
                <span className={styles.phoneWebUrl}>{url || "https://your-site.com"}</span>
                <span style={{ fontSize: "2rem" }}>🌐</span>
                <span className={styles.phoneWebTitle}>{name || t.simMockWebsiteTitle}</span>
                <p className={styles.phoneWebSlogan}>{isRtl ? "واجهة متصفح متجاوبة تفاعلية" : "Interactive responsive mobile view"}</p>
                <div style={{ width: "30px", height: "30px", border: "2px solid rgba(255,255,255,0.1)", borderTopColor: primaryColor, borderRadius: "50%", animation: "spin-slow 1s linear infinite" }} />
              </div>

              {/* Push alert popup drops from top inside phone frame */}
              <div className={`${styles.phonePushToast} ${showPushToast ? styles.phonePushToastActive : ""}`}>
                <div className={styles.pushToastIcon}>🔔</div>
                <div className={styles.pushToastInfo}>
                  <span className={styles.pushToastTitle}>{t.simMockNotification}</span>
                  <p className={styles.pushToastBody}>{t.simMockNotificationBody}</p>
                </div>
              </div>

              {/* Splash Overlay playing preview inside phone */}
              <div
                className={`${styles.phoneSplashOverlay} ${showSplashPreview ? styles.phoneSplashOverlayActive : ""}`}
                style={{ background: `linear-gradient(135deg, ${statusBarColor} 0%, ${primaryColor} 100%)` }}
              >
                <div className={styles.phoneSplashLogo}>
                  {splashBase64 ? (
                    <img src={splashBase64} className={styles.phoneSplashLogoImg} alt="splash preview logo" />
                  ) : (
                    "🚀"
                  )}
                </div>
                <div className={styles.phoneSplashSpinner} />
              </div>

              {/* Mock AdMob Banner Ad */}
              {admobEnabled && (
                <div className={styles.phoneAdmobBanner}>
                  💰 {t.simAdmobBannerText}
                </div>
              )}
            </div>

            {/* Bottom Menu Navigation Bar */}
            {navType === "bottom" && (
              <div className={styles.phoneBottomNav}>
                <div className={`${styles.bottomNavItem} ${styles.bottomNavItemActive}`}>
                  <span className={styles.bottomNavIcon} style={{ color: primaryColor }}>🏠</span>
                  <span style={{ color: primaryColor }}>{t.simMockHome}</span>
                </div>
                <div className={styles.bottomNavItem}>
                  <span className={styles.bottomNavIcon}>📁</span>
                  <span>{t.simMockCategories}</span>
                </div>
                <div className={styles.bottomNavItem}>
                  <span className={styles.bottomNavIcon}>🛒</span>
                  <span>{t.simMockCart}</span>
                </div>
                <div className={styles.bottomNavItem}>
                  <span className={styles.bottomNavIcon}>👤</span>
                  <span>{t.simMockAccount}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Controls Toolbars */}
        <div className={styles.simControls}>
          <button className={styles.btnSimControl} onClick={playSplashAnimation}>
            {t.simSplashBtn}
          </button>
          {pushEnabled && (
            <button className={styles.btnSimControl} onClick={triggerPushPreview}>
              {t.simNotificationBtn}
            </button>
          )}
        </div>
      </div>

      {/* Cloud compiling progress dialogue overlay */}
      {isBuilding && (
        <div className={styles.compileOverlay}>
          <div className={styles.compileBox}>
            {!buildCompleted ? (
              <>
                <div className={styles.compileSpinner} style={{ borderTopColor: primaryColor }} />
                <h2 className={styles.compileEngineTitle}>{t.engineTitle}</h2>
                
                <div className={styles.compileStatusText}>
                  {buildStepIndex === 0 && t.engineStep1}
                  {buildStepIndex === 1 && t.engineStep2}
                  {buildStepIndex === 2 && t.engineStep3}
                  {buildStepIndex === 3 && t.engineStep4}
                </div>

                <div className={styles.progressContainer}>
                  <div
                    className={styles.progressBar}
                    style={{ width: `${buildProgress}%`, background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)` }}
                  />
                </div>

                <div className={styles.compilePercentage}>{buildProgress}%</div>
              </>
            ) : (
              <>
                <div className={styles.successBadge}>🎉</div>
                <h2 className={styles.compileEngineTitle} style={{ color: "var(--secondary)" }}>
                  {t.engineSuccess}
                </h2>
                <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                  {t.engineReadyApk}
                </p>

                {/* Simulated QR Code using HTML grid elements */}
                <div className={styles.qrContainer}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(10, 1fr)",
                      width: "120px",
                      height: "120px",
                      background: "#fff",
                      gap: "2px",
                    }}
                  >
                    {Array.from({ length: 100 }).map((_, idx) => {
                      const isFilled =
                        (idx % 3 === 0 && idx % 2 === 0) ||
                        idx < 20 ||
                        idx > 80 ||
                        idx % 7 === 0 ||
                        (idx > 30 && idx < 40) ||
                        (idx > 60 && idx < 70);
                      return (
                        <div
                          key={idx}
                          style={{
                            background: isFilled ? "#000" : "#fff",
                            borderRadius: "1px",
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block" }}>
                  {t.engineScanQr}
                </span>

                <div className={styles.btnDownloadRow}>
                  <button
                    className={`${styles.btnSimControl} ${styles.btnActionPrimary}`}
                    style={{ width: "100%", padding: "0.9rem" }}
                    onClick={() => {
                      alert(isRtl ? "جاري تحميل التطبيق..." : "Downloading APK package...");
                    }}
                  >
                    📥 {t.btnDownloadAPK} (APK - 12.8 MB)
                  </button>
                  <button
                    className={styles.btnSimControl}
                    style={{ width: "100%", padding: "0.9rem" }}
                    onClick={handleSaveToDashboard}
                  >
                    💾 {isRtl ? "حفظ وإضافة للوحة التحكم" : "Save & Add to Dashboard"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
