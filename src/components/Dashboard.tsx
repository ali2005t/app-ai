import React, { useState, useRef } from "react";
import styles from "./Dashboard.module.css";
import { translations, Language } from "../utils/locales";
import { deleteUserApp, logBroadcastNotification, auth, signOut } from "../utils/firebase";
import { AuthenticatedUser } from "../app/page";

export interface AppConfig {
  id: string;
  name: string;
  url: string;
  packageName: string;
  version: string;
  primaryColor: string;
  secondaryColor: string;
  statusBarColor: string;
  navType: "none" | "bottom" | "drawer";
  admobEnabled: boolean;
  admobBannerId?: string;
  admobInterstitialId?: string;
  firebaseEnabled: boolean;
  firebaseJsonUploaded: boolean;
  pushEnabled: boolean;
  status: "Ready" | "Building" | "Draft";
  createdAt: string;
  iconBase64?: string;
}

interface DashboardProps {
  lang: Language;
  setView: (view: "landing" | "dashboard" | "builder") => void;
  apps: AppConfig[];
  setApps: React.Dispatch<React.SetStateAction<AppConfig[]>>;
  editApp: (app: AppConfig) => void;
  user: AuthenticatedUser;
  setUser: React.Dispatch<React.SetStateAction<AuthenticatedUser | null>>;
}

export default function Dashboard({
  lang,
  setView,
  apps,
  setApps,
  editApp,
  user,
  setUser,
}: DashboardProps) {
  const t = translations[lang];
  const isRtl = t.dir === "rtl";

  // Dashboard Stats States
  const [activeChart, setActiveChart] = useState<"users" | "revenue">("users");
  
  // Push Broadcaster States
  const [pushTitle, setPushTitle] = useState("");
  const [pushMsg, setPushMsg] = useState("");
  const [pushAppId, setPushAppId] = useState("");
  const [pushAlert, setPushAlert] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  const pushFormRef = useRef<HTMLDivElement>(null);

  // Quick Action: Pre-fill push form
  const handleQuickPush = (appId: string) => {
    setPushAppId(appId);
    if (pushFormRef.current) {
      pushFormRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Submit push notification simulation
  const handleSendPush = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pushTitle.trim() || !pushMsg.trim() || !pushAppId) {
      setPushAlert({ type: "error", msg: t.pushError });
      return;
    }

    setIsBroadcasting(true);
    setPushAlert(null);

    const targetApp = apps.find(app => app.id === pushAppId);
    const appName = targetApp ? targetApp.name : "Unknown App";

    // Save notification broadcast event record permanently in Firestore / LocalStorage logs
    await logBroadcastNotification(user.uid, pushAppId, appName, pushTitle, pushMsg);

    // Simulate OneSignal / Firebase dispatch API
    setTimeout(() => {
      setIsBroadcasting(false);
      setPushAlert({ type: "success", msg: t.pushSuccess });
      setPushTitle("");
      setPushMsg("");
      
      // Automatically clear alert after 5s
      setTimeout(() => {
        setPushAlert(null);
      }, 5000);
    }, 2000);
  };

  // Permanently delete application from Firestore and Dashboard state
  const handleDeleteApp = async (appId: string) => {
    const confirmation = confirm(
      isRtl
        ? "هل أنت متأكد من حذف هذا التطبيق نهائياً؟"
        : "Are you sure you want to permanently delete this application?"
    );
    if (confirmation) {
      await deleteUserApp(user.uid, appId);
      setApps(apps.filter((app) => app.id !== appId));
    }
  };

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    } else {
      localStorage.removeItem("appforge_current_mock_user");
      setUser(null);
      window.location.reload();
    }
  };

  const handleDownloadAPK = (appName: string) => {
    // Simulated direct download link
    const link = document.createElement("a");
    link.href = "#";
    link.setAttribute("download", `${appName.toLowerCase().replace(/\s+/g, "_")}.apk`);
    // Create custom download action popup or alert
    alert(isRtl ? `جاري تحميل ملف APK لتطبيق ${appName}...` : `Starting APK download for ${appName}...`);
  };

  // SVG Chart Paths & Data Points
  // Simulated stats for 7 days
  const userChartPoints = "M 50 180 Q 150 50 250 120 T 450 60 T 650 110 T 850 40 T 1050 80";
  const userGradientPoints = "M 50 180 Q 150 50 250 120 T 450 60 T 650 110 T 850 40 T 1050 80 L 1050 240 L 50 240 Z";

  const revChartPoints = "M 50 160 Q 150 180 250 130 T 450 90 T 650 70 T 850 100 T 1050 30";
  const revGradientPoints = "M 50 160 Q 150 180 250 130 T 450 90 T 650 70 T 850 100 T 1050 30 L 1050 240 L 50 240 Z";

  return (
    <div className={styles.dashboard} style={{ direction: t.dir as any }}>
      {/* Toolbar area */}
      <div className={styles.toolbar}>
        <div className={styles.titleArea}>
          <h1 className={styles.title}>{t.dashTitle}</h1>
          <p className={styles.subtitle}>{t.dashSub}</p>
        </div>
        <div className={styles.toolbarActions}>
          <div className={styles.userProfileCard}>
            {user.photoURL ? (
              <img src={user.photoURL} className={styles.userAvatar} alt="Profile" />
            ) : (
              <div className={styles.userInitialAvatar}>
                {user.displayName?.substring(0, 1).toUpperCase() || "U"}
              </div>
            )}
            <div className={styles.userInfoText}>
              <span className={styles.userDisplayName}>{user.displayName}</span>
              <span className={styles.userEmail}>{user.email}</span>
            </div>
            <button className={styles.btnLogout} onClick={handleSignOut} title={isRtl ? "تسجيل الخروج" : "Sign Out"}>
              🚪
            </button>
          </div>
          <button className={`${styles.btnAction} ${styles.btnActionPrimary}`} onClick={() => setView("builder")}>
            <span style={{ fontSize: "1.2rem", fontWeight: "bold" }}>+</span>
            <span>{t.btnNewApp}</span>
          </button>
        </div>
      </div>

      {/* Grid of stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span>{t.statTotalApps}</span>
            <span className={styles.statIcon}>📱</span>
          </div>
          <div className={`${styles.statValue} ${styles.statValueHighlight}`}>{apps.length}</div>
          <div className={`${styles.statChange} ${styles.statChangeUp}`}>
            <span>▲ +100%</span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: "normal" }}>this month</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span>{t.statActiveUsers}</span>
            <span className={styles.statIcon}>👥</span>
          </div>
          <div className={styles.statValue}>{apps.length > 0 ? "4,820" : "0"}</div>
          <div className={`${styles.statChange} ${styles.statChangeUp}`}>
            <span>▲ +24.8%</span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: "normal" }}>last 7d</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span>{t.statPushSent}</span>
            <span className={styles.statIcon}>🔔</span>
          </div>
          <div className={styles.statValue}>{apps.length > 0 ? "24,195" : "0"}</div>
          <div className={`${styles.statChange} ${styles.statChangeUp}`}>
            <span>▲ +12.3%</span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: "normal" }}>delivery rate</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span>{t.statAdMobRev}</span>
            <span className={styles.statIcon}>💰</span>
          </div>
          <div className={`${styles.statValue} ${styles.statChangeUp}`}>
            ${apps.length > 0 ? "342.50" : "0.00"}
          </div>
          <div className={`${styles.statChange} ${styles.statChangeUp}`}>
            <span>▲ +38.4%</span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", fontWeight: "normal" }}>CPC ads</span>
          </div>
        </div>
      </div>

      {/* SVG Analytics Line Chart */}
      <div className={styles.analyticsCard}>
        <div className={styles.analyticsHeader}>
          <h2 className={styles.sectionTitle}>{t.analyticsTitle}</h2>
          <div className={styles.chartToggler}>
            <button
              className={`${styles.chartTab} ${activeChart === "users" ? styles.chartTabActive : ""}`}
              onClick={() => setActiveChart("users")}
            >
              {t.chartActiveUsers}
            </button>
            <button
              className={`${styles.chartTab} ${activeChart === "revenue" ? styles.chartTabActive : ""}`}
              onClick={() => setActiveChart("revenue")}
            >
              {t.chartRevenue}
            </button>
          </div>
        </div>

        <div className={styles.chartWrapper}>
          <svg className={styles.svgChart} viewBox="0 0 1100 250" preserveAspectRatio="none">
            <defs>
              <linearGradient id="neonGlowGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={activeChart === "users" ? "#6366f1" : "#10b981"} stopOpacity="0.45" />
                <stop offset="100%" stopColor={activeChart === "users" ? "#6366f1" : "#10b981"} stopOpacity="0.00" />
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            <line x1="50" y1="40" x2="1050" y2="40" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            <line x1="50" y1="90" x2="1050" y2="90" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            <line x1="50" y1="140" x2="1050" y2="140" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            <line x1="50" y1="190" x2="1050" y2="190" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
            <line x1="50" y1="240" x2="1050" y2="240" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />

            {/* Neon Chart Line */}
            <path
              className={styles.chartLine}
              d={activeChart === "users" ? userChartPoints : revChartPoints}
              fill="none"
              stroke={activeChart === "users" ? "#6366f1" : "#10b981"}
              strokeWidth="4.5"
              strokeLinecap="round"
            />

            {/* Underline fill gradient */}
            <path
              d={activeChart === "users" ? userGradientPoints : revGradientPoints}
              fill="url(#neonGlowGrad)"
            />

            {/* Nodes */}
            <circle cx="50" cy={activeChart === "users" ? "180" : "160"} r="6" fill="#060813" stroke={activeChart === "users" ? "#6366f1" : "#10b981"} strokeWidth="3" />
            <circle cx="250" cy={activeChart === "users" ? "120" : "130"} r="6" fill="#060813" stroke={activeChart === "users" ? "#6366f1" : "#10b981"} strokeWidth="3" />
            <circle cx="450" cy={activeChart === "users" ? "60" : "90"} r="6" fill="#060813" stroke={activeChart === "users" ? "#6366f1" : "#10b981"} strokeWidth="3" />
            <circle cx="650" cy={activeChart === "users" ? "110" : "70"} r="6" fill="#060813" stroke={activeChart === "users" ? "#6366f1" : "#10b981"} strokeWidth="3" />
            <circle cx="850" cy={activeChart === "users" ? "40" : "100"} r="6" fill="#060813" stroke={activeChart === "users" ? "#6366f1" : "#10b981"} strokeWidth="3" />
            <circle cx="1050" cy={activeChart === "users" ? "80" : "30"} r="6" fill="#060813" stroke={activeChart === "users" ? "#6366f1" : "#10b981"} strokeWidth="3" />
          </svg>
        </div>
      </div>

      {/* Applications Section */}
      <div>
        <div className={styles.sectionTitleRow}>
          <h2 className={styles.sectionTitle}>{t.myApps}</h2>
        </div>

        {apps.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem", background: "rgba(13, 18, 44, 0.45)", borderRadius: "20px", border: "1px solid var(--border-glass)" }}>
            <span style={{ fontSize: "3rem", display: "block", marginBottom: "1rem" }}>📂</span>
            <h3 style={{ fontSize: "1.2rem", fontWeight: "bold", marginBottom: "0.5rem" }}>{isRtl ? "لم تقم بإنشاء أي تطبيقات بعد" : "No applications generated yet"}</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>{isRtl ? "رابط واحد يفصلك عن امتلاك أول تطبيق أندرويد متكامل" : "Only one link separates you from owning your first native Android app"}</p>
            <button className={`${styles.btnAction} ${styles.btnActionPrimary}`} style={{ margin: "0 auto" }} onClick={() => setView("builder")}>
              {t.btnNewApp}
            </button>
          </div>
        ) : (
          <div className={styles.appsGrid}>
            {apps.map((app) => (
              <div key={app.id} className={styles.appCard}>
                <div className={styles.appInfoRow}>
                  <div className={styles.appIconWrapper}>
                    {app.iconBase64 ? (
                      <img src={app.iconBase64} alt={app.name} className={styles.appIconImg} />
                    ) : (
                      app.name.substring(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className={styles.appDetails}>
                    <h3 className={styles.appName}>{app.name}</h3>
                    <div className={styles.appMeta}>
                      <span>v{app.version}</span>
                      <span className={styles.appDivider}>•</span>
                      <span
                        className={`${styles.statusTag} ${
                          app.status === "Ready"
                            ? styles.statusReady
                            : app.status === "Building"
                            ? styles.statusBuilding
                            : styles.statusDraft
                        }`}
                      >
                        {app.status === "Ready" && t.appStatusReady}
                        {app.status === "Building" && t.appStatusBuilding}
                        {app.status === "Draft" && t.appStatusDraft}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.appDivider} />

                <div className={styles.appConfigValues}>
                  <div className={styles.configItem}>
                    <span className={styles.configLabel}>{t.tableUrl}</span>
                    <span className={styles.configValue}>{app.url}</span>
                  </div>
                  <div className={styles.configItem}>
                    <span className={styles.configLabel}>{t.fieldPkgLabel}</span>
                    <span className={styles.configValue}>{app.packageName}</span>
                  </div>
                  <div className={styles.configItem}>
                    <span className={styles.configLabel}>{t.fieldNavType}</span>
                    <span className={styles.configValue}>
                      {app.navType === "none" && t.navTypeNone}
                      {app.navType === "bottom" && t.navTypeBottom}
                      {app.navType === "drawer" && t.navTypeDrawer}
                    </span>
                  </div>
                  <div className={styles.configItem}>
                    <span className={styles.configLabel}>{t.tableDate}</span>
                    <span className={styles.configValue}>{app.createdAt}</span>
                  </div>
                </div>

                <div className={styles.appDivider} />

                <div className={styles.appActionsRow}>
                  {app.status === "Ready" && (
                    <>
                      <button
                        className={`${styles.btnAction} ${styles.btnActionPrimary}`}
                        onClick={() => handleDownloadAPK(app.name)}
                      >
                        📥 {t.btnDownloadAPK}
                      </button>
                      {app.pushEnabled && (
                        <button
                          className={styles.btnAction}
                          onClick={() => handleQuickPush(app.id)}
                        >
                          🔔 {t.btnPushSender}
                        </button>
                      )}
                    </>
                  )}
                  <button className={styles.btnAction} onClick={() => editApp(app)}>
                    ⚙️ {t.btnEdit}
                  </button>
                  <button
                    className={styles.btnAction}
                    style={{ color: "var(--danger)" }}
                    onClick={() => handleDeleteApp(app.id)}
                  >
                    🗑️ {isRtl ? "حذف" : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Push Broadcaster form */}
      {apps.some(app => app.pushEnabled && app.status === "Ready") && (
        <div className={styles.pushBroadcastCard} ref={pushFormRef}>
          <div className={styles.titleArea}>
            <h2 className={styles.sectionTitle}>📣 {t.pushSenderTitle}</h2>
          </div>

          <form className={styles.pushBroadcastForm} onSubmit={handleSendPush}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>{t.pushFormTarget}</label>
              <select
                className={styles.formSelect}
                value={pushAppId}
                onChange={(e) => setPushAppId(e.target.value)}
                required
              >
                <option value="">-- {isRtl ? "اختر التطبيق المستهدف" : "Select Target App"} --</option>
                {apps
                  .filter((app) => app.pushEnabled && app.status === "Ready")
                  .map((app) => (
                    <option key={app.id} value={app.id}>
                      {app.name} ({app.packageName})
                    </option>
                  ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>{t.pushFormTitle}</label>
              <input
                type="text"
                className={styles.formInput}
                placeholder={isRtl ? "أدخل عنوان الإشعار..." : "Enter notification title..."}
                value={pushTitle}
                onChange={(e) => setPushTitle(e.target.value)}
                required
              />
            </div>

            <div className={`${styles.formGroup} ${styles.pushFormActions}`} style={{ gridColumn: "span 2" }}>
              <label className={styles.formLabel}>{t.pushFormMsg}</label>
              <textarea
                className={styles.formTextarea}
                placeholder={isRtl ? "اكتب محتوى رسالتك هنا..." : "Type your notification message here..."}
                value={pushMsg}
                onChange={(e) => setPushMsg(e.target.value)}
                required
              />
            </div>

            <div className={styles.pushFormActions}>
              {pushAlert && (
                <div className={pushAlert.type === "success" ? styles.alertSuccess : styles.alertError}>
                  {pushAlert.type === "success" ? "✅" : "❌"} {pushAlert.msg}
                </div>
              )}

              <button
                type="submit"
                className={`${styles.btnAction} ${styles.btnActionPrimary}`}
                style={{ width: "100%", padding: "1rem" }}
                disabled={isBroadcasting}
              >
                {isBroadcasting
                  ? (isRtl ? "جاري البث والتشغيل..." : "Broadcasting via SDK...")
                  : t.pushFormBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
