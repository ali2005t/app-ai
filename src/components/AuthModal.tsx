import React, { useState } from "react";
import styles from "./AuthModal.module.css";
import { auth, GoogleAuthProvider, signInWithPopup } from "../utils/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { Language, translations } from "../utils/locales";

interface AuthModalProps {
  lang: Language;
  onAuthSuccess: (user: { uid: string; email: string; displayName?: string; photoURL?: string }) => void;
}

export default function AuthModal({ lang, onAuthSuccess }: AuthModalProps) {
  const t = translations[lang];
  const isRtl = lang === "ar";

  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic login execution (Firebase Live Auth or Resilient Local Fallback)
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(isRtl ? "يرجى ملء جميع الحقول المطلوبة." : "Please fill out all required fields.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (auth) {
        // Firebase Live Auth
        if (activeTab === "signin") {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          const u = userCredential.user;
          onAuthSuccess({
            uid: u.uid,
            email: u.email || "",
            displayName: u.displayName || u.email?.split("@")[0] || "User",
          });
        } else {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          const u = userCredential.user;
          onAuthSuccess({
            uid: u.uid,
            email: u.email || "",
            displayName: u.displayName || u.email?.split("@")[0] || "User",
          });
        }
      } else {
        // LocalStorage Fallback Auth Simulation
        setTimeout(() => {
          const storedUsers = localStorage.getItem("appforge_mock_users");
          const users = storedUsers ? JSON.parse(storedUsers) : {};

          if (activeTab === "signin") {
            if (users[email] && users[email].password === password) {
              onAuthSuccess({
                uid: users[email].uid,
                email: email,
                displayName: email.split("@")[0],
              });
            } else {
              setError(
                isRtl
                  ? "عذراً، البريد الإلكتروني أو كلمة المرور غير صحيحة."
                  : "Invalid email address or password configuration."
              );
              setIsLoading(false);
            }
          } else {
            if (users[email]) {
              setError(
                isRtl
                  ? "البريد الإلكتروني مسجل بالفعل، يرجى تسجيل الدخول."
                  : "This email address is already registered."
              );
              setIsLoading(false);
            } else {
              const mockUid = Math.random().toString(36).substring(2, 11);
              users[email] = { password, uid: mockUid };
              localStorage.setItem("appforge_mock_users", JSON.stringify(users));

              onAuthSuccess({
                uid: mockUid,
                email: email,
                displayName: email.split("@")[0],
              });
            }
          }
        }, 1200);
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      // Map basic Firebase Errors to friendly Arabic / English alerts
      let msg = err.message || "An authentication error occurred.";
      if (err.code === "auth/invalid-credential") {
        msg = isRtl
          ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
          : "Invalid email address or password.";
      } else if (err.code === "auth/email-already-in-use") {
        msg = isRtl
          ? "هذا البريد الإلكتروني مسجل ومستخدم بالفعل."
          : "This email address is already in use.";
      } else if (err.code === "auth/weak-password") {
        msg = isRtl
          ? "كلمة المرور ضعيفة للغاية، يجب أن تكون 6 أحرف على الأقل."
          : "Weak password. Password must be at least 6 characters.";
      }
      setError(msg);
      setIsLoading(false);
    }
  };

  // Google OAuth Popup Auth Handler
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (auth) {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, provider);
        const u = result.user;
        onAuthSuccess({
          uid: u.uid,
          email: u.email || "",
          displayName: u.displayName || "Google User",
          photoURL: u.photoURL || undefined,
        });
      } else {
        // Simulated Google popup login for local fallback testing
        setTimeout(() => {
          const mockUid = "google_" + Math.random().toString(36).substring(2, 11);
          onAuthSuccess({
            uid: mockUid,
            email: "googleuser@gmail.com",
            displayName: isRtl ? "مستخدم جوجل التجريبي" : "Mock Google User",
            photoURL: "https://lh3.googleusercontent.com/a/default-user=s96-c",
          });
        }, 1500);
      }
    } catch (err: any) {
      console.error("Google Auth error:", err);
      setError(err.message || "Failed to sign in with Google.");
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.authOverlay} style={{ direction: isRtl ? "rtl" : "ltr" }}>
      <div className={styles.authBox}>
        <div className={styles.headerArea}>
          <span className={styles.logoGlow}>🛠️ AppForge AI</span>
          <h2 className={styles.title}>
            {activeTab === "signin"
              ? (isRtl ? "مرحباً بك مجدداً" : "Welcome Back")
              : (isRtl ? "إنشاء حساب جديد" : "Create Account")}
          </h2>
          <p className={styles.subtitle}>
            {isRtl
              ? "حوّل موقعك إلى تطبيق أندرويد احترافي خلال دقائق"
              : "Convert any website into a native Android app in minutes"}
          </p>
        </div>

        {/* Tab Selection */}
        <div className={styles.tabsRow}>
          <button
            className={`${styles.tabBtn} ${activeTab === "signin" ? styles.tabBtnActive : ""}`}
            onClick={() => {
              setActiveTab("signin");
              setError(null);
            }}
          >
            {isRtl ? "تسجيل الدخول" : "Sign In"}
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === "signup" ? styles.tabBtnActive : ""}`}
            onClick={() => {
              setActiveTab("signup");
              setError(null);
            }}
          >
            {isRtl ? "إنشاء حساب" : "Sign Up"}
          </button>
        </div>

        {error && <div className={styles.errorAlert}>⚠️ {error}</div>}

        {/* Credential login form */}
        <form className={styles.authForm} onSubmit={handleAuthSubmit}>
          <div className={styles.inputGroup}>
            <label className={styles.inputLabel}>{isRtl ? "البريد الإلكتروني" : "Email Address"}</label>
            <input
              type="email"
              className={styles.inputField}
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.inputLabel}>{isRtl ? "كلمة المرور" : "Password"}</label>
            <input
              type="password"
              className={styles.inputField}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <button type="submit" className={styles.btnActionPrimary} disabled={isLoading}>
            {isLoading
              ? (isRtl ? "جاري التحقق من الحساب..." : "Verifying details...")
              : activeTab === "signin"
              ? (isRtl ? "سجل الدخول الآن" : "Sign In Now")
              : (isRtl ? "أنشئ حسابك المجاني" : "Create Free Account")}
          </button>
        </form>

        <div className={styles.divider}>
          <span>{isRtl ? "أو الدخول عبر الحسابات" : "Or authentication via"}</span>
        </div>

        {/* Glowing Google Authentication Trigger */}
        <button className={styles.btnGoogle} onClick={handleGoogleSignIn} disabled={isLoading}>
          <span className={styles.btnGoogleIcon}>🌐</span>
          <span>
            {isLoading
              ? (isRtl ? "جاري تحميل خادم جوجل..." : "Loading authentication...")
              : activeTab === "signin"
              ? (isRtl ? "الدخول بواسطة Google" : "Continue with Google")
              : (isRtl ? "التسجيل بواسطة Google" : "Sign Up with Google")}
          </span>
        </button>
      </div>
    </div>
  );
}
