import React, { useState } from "react";
import styles from "./LandingPage.module.css";
import { translations, Language } from "../utils/locales";

interface LandingPageProps {
  lang: Language;
  setLang: (lang: Language) => void;
  setView: (view: "landing" | "dashboard" | "builder") => void;
  setBuilderInitialUrl: (url: string) => void;
}

export default function LandingPage({
  lang,
  setLang,
  setView,
  setBuilderInitialUrl,
}: LandingPageProps) {
  const t = translations[lang];
  const isRtl = t.dir === "rtl";

  // State Management
  const [urlInput, setUrlInput] = useState("");
  const [activeTab, setActiveTab] = useState<"ecom" | "edu" | "corp" | "blog" | "freelance">("ecom");
  const [isAnnual, setIsAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleLanguage = () => {
    setLang(lang === "ar" ? "en" : "ar");
  };

  const handleStartBuilding = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      setBuilderInitialUrl(urlInput.trim());
    }
    setView("builder");
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  // Dynamic Prices
  const getProPrice = () => (isAnnual ? Math.round(29 * 0.8) : 29);
  const getEntPrice = () => (isAnnual ? Math.round(99 * 0.8) : 99);

  return (
    <div className={styles.container} style={{ direction: t.dir as any }}>
      {/* Navigation Header */}
      <header className={styles.header}>
        <nav className={styles.navbar}>
          <div className={styles.logo} onClick={() => setView("landing")}>
            <span>{t.brand}</span>
            <span className={styles.logoDot} />
          </div>

          <ul className={styles.navLinks}>
            <li>
              <a className={styles.navLink} onClick={() => setView("landing")}>
                {t.navHome}
              </a>
            </li>
            <li>
              <a className={styles.navLink} href="#features">
                {t.featuresTitle}
              </a>
            </li>
            <li>
              <a className={styles.navLink} href="#pricing">
                {t.navPricing}
              </a>
            </li>
            <li>
              <a className={styles.navLink} href="#faq">
                {t.faqTitle}
              </a>
            </li>
          </ul>

          <div className={styles.navActions}>
            <button className={styles.btnLang} onClick={toggleLanguage}>
              <svg
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M12 2a10 10 0 100 20 10 10 0 000-20zM2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
              </svg>
              <span>{t.navLanguage}</span>
            </button>
            <button className={styles.btnPrimary} onClick={() => setView("dashboard")}>
              {t.navDashboard}
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.badge}>
          <span className={styles.badgePulse} />
          <span>{t.slogan}</span>
        </div>
        <h1 className={styles.headline}>
          <span className={styles.headlineGradient}>{t.heroHeadline}</span>
        </h1>
        <p className={styles.subheadline}>{t.heroSubheadline}</p>

        <form className={styles.heroSearch} onSubmit={handleStartBuilding}>
          <input
            type="text"
            className={styles.heroSearchInput}
            placeholder={t.fieldUrlPlaceholder}
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            required
          />
          <button type="submit" className={styles.btnSearchSubmit}>
            {t.ctaStart}
          </button>
        </form>

        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <div className={styles.statNum}>+2,500</div>
            <div className={styles.statLabel}>تطبيق تم إنشاؤه | Apps Generated</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNum}>99.9%</div>
            <div className={styles.statLabel}>وقت التشغيل | Compiler Uptime</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNum}>&lt; 5 Min</div>
            <div className={styles.statLabel}>سرعة استخراج APK | Packaging Time</div>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className={styles.section} id="how-it-works">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{t.stepsTitle}</h2>
          <p className={styles.sectionSub}>{t.stepsSub}</p>
        </div>

        <div className={styles.stepsGrid}>
          {[
            { num: "01", title: t.step1Title, desc: t.step1Desc, icon: "👤" },
            { num: "02", title: t.step2Title, desc: t.step2Desc, icon: "🔗" },
            { num: "03", title: t.step3Title, desc: t.step3Desc, icon: "🎨" },
            { num: "04", title: t.step4Title, desc: t.step4Desc, icon: "🔔" },
            { num: "05", title: t.step5Title, desc: t.step5Desc, icon: "⚙️" },
            { num: "06", title: t.step6Title, desc: t.step6Desc, icon: "📲" },
          ].map((step, idx) => (
            <div key={idx} className={styles.stepCard}>
              <span className={styles.stepNum}>{step.num}</span>
              <div className={styles.stepIconContainer}>{step.icon}</div>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepDesc}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Target Audience Tabs Interactive Panel */}
      <section className={`${styles.section} ${styles.audienceSection}`}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{t.audienceTitle}</h2>
          <p className={styles.sectionSub}>{t.audienceSub}</p>
        </div>

        <div className={styles.tabsContainer}>
          {[
            { id: "ecom", label: t.audEcom },
            { id: "edu", label: t.audEdu },
            { id: "corp", label: t.audCorp },
            { id: "blog", label: t.audBlogs },
            { id: "freelance", label: t.audFreelance },
          ].map((tab) => (
            <button
              key={tab.id}
              className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabBtnActive : ""}`}
              onClick={() => setActiveTab(tab.id as any)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className={styles.tabDisplayPanel}>
          <div className={styles.tabContent}>
            <h3 className={styles.tabTitle}>
              {activeTab === "ecom" && t.audEcom}
              {activeTab === "edu" && t.audEdu}
              {activeTab === "corp" && t.audCorp}
              {activeTab === "blog" && t.audBlogs}
              {activeTab === "freelance" && t.audFreelance}
            </h3>
            <p className={styles.tabDesc}>
              {activeTab === "ecom" && t.audEcomDesc}
              {activeTab === "edu" && t.audEduDesc}
              {activeTab === "corp" && t.audCorpDesc}
              {activeTab === "blog" && t.audBlogsDesc}
              {activeTab === "freelance" && t.audFreelanceDesc}
            </p>

            <div className={styles.tabHighlights}>
              {[1, 2, 3].map((num) => (
                <div key={num} className={styles.tabHighlightItem}>
                  <span className={styles.tabHighlightIcon}>
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span>
                    {activeTab === "ecom" &&
                      (num === 1 ? "ربط متكامل مع سلال الشراء" : num === 2 ? "تحميل سريع وصور متجاوبة" : "دعم بوابات الدفع الإلكتروني")}
                    {activeTab === "edu" &&
                      (num === 1 ? "مشاهدة الفيديوهات التعليمية بملء الشاشة" : num === 2 ? "تنبيهات فورية للمحاضرات" : "تحميل الواجبات والمقررات")}
                    {activeTab === "corp" &&
                      (num === 1 ? "هوية بصرية فاخرة متطابقة" : num === 2 ? "خرائط الفروع ومواقعها" : "روابط اتصال مباشرة سريعة")}
                    {activeTab === "blog" &&
                      (num === 1 ? "إشعارات عاجلة للمقالات الجديدة" : num === 2 ? "وضعية القراءة الليلية المريحة" : "مشاركة المحتوى بضغطة زر")}
                    {activeTab === "freelance" &&
                      (num === 1 ? "بناء سريع ومحاكاة مسبقة" : num === 2 ? "تحقيق ربح إضافي من AdMob" : "أقل تكلفة تطوير عالمياً")}
                  </span>
                </div>
              ))}
            </div>
            
            <div style={{ marginTop: "1.5rem" }}>
              <button className={styles.btnPrimary} onClick={() => setView("builder")}>
                {t.ctaStart}
              </button>
            </div>
          </div>

          <div className={styles.tabGraphicWrapper}>
            <div className={styles.mockPhoneFrame}>
              <div className={styles.mockPhoneStatusBar}>
                <span>10:30 AM</span>
                <span>🔋 95%</span>
              </div>
              <div className={styles.mockPhoneContent}>
                <div className={styles.mockPhoneHeader}>
                  <div className={styles.mockPhoneAvatar}>AF</div>
                  <div className={styles.mockPhoneTitle}>
                    {activeTab === "ecom" && "Super E-Store"}
                    {activeTab === "edu" && "Academy Online"}
                    {activeTab === "corp" && "Global Corp"}
                    {activeTab === "blog" && "News Feed"}
                    {activeTab === "freelance" && "Dev Portfolio"}
                  </div>
                </div>

                <div className={styles.mockPhoneBody}>
                  {activeTab === "ecom" && (
                    <>
                      <div className={styles.mockStoreHero}>Summer Sale - Up to 50% Off!</div>
                      <div className={styles.mockStoreGrid}>
                        <div className={styles.mockStoreItem}>
                          <div className={styles.mockStoreImg} style={{ background: "rgba(99,102,241,0.2)" }} />
                          <div className={styles.mockStoreTxt} />
                          <div className={styles.mockStorePrice} />
                        </div>
                        <div className={styles.mockStoreItem}>
                          <div className={styles.mockStoreImg} style={{ background: "rgba(16,185,129,0.2)" }} />
                          <div className={styles.mockStoreTxt} />
                          <div className={styles.mockStorePrice} />
                        </div>
                      </div>
                    </>
                  )}
                  {activeTab === "edu" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <div style={{ height: "100px", background: "#1f2937", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem" }}>🎬 Play Lecture 1</div>
                      <div style={{ height: "12px", background: "rgba(255,255,255,0.1)", borderRadius: "6px" }} />
                      <div style={{ height: "12px", background: "rgba(255,255,255,0.1)", borderRadius: "6px", width: "80%" }} />
                    </div>
                  )}
                  {activeTab === "corp" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      <div style={{ height: "80px", background: "rgba(255,255,255,0.03)", borderRadius: "8px", padding: "10px", fontSize: "0.7rem", border: "1px solid rgba(255,255,255,0.05)" }}>🏢 About Our Agency</div>
                      <div style={{ height: "40px", background: "var(--grad-primary)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: "bold" }}>📞 Contact Agent</div>
                    </div>
                  )}
                  {activeTab === "blog" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                      <div style={{ padding: "8px", background: "rgba(255,255,255,0.03)", borderRadius: "6px" }}>
                        <div style={{ fontWeight: "bold", fontSize: "0.7rem", marginBottom: "4px" }}>Breaking News: AI Platform Released</div>
                        <div style={{ fontSize: "0.6rem", color: "var(--text-muted)" }}>Read more ...</div>
                      </div>
                      <div style={{ padding: "8px", background: "rgba(255,255,255,0.03)", borderRadius: "6px" }}>
                        <div style={{ fontWeight: "bold", fontSize: "0.7rem", marginBottom: "4px" }}>Web conversion techniques simplified</div>
                        <div style={{ fontSize: "0.6rem", color: "var(--text-muted)" }}>Read more ...</div>
                      </div>
                    </div>
                  )}
                  {activeTab === "freelance" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", alignItems: "center", justifyContent: "center", flex: "1" }}>
                      <div style={{ width: "60px", height: "60px", borderRadius: "50%", background: "var(--grad-neon)" }} />
                      <div style={{ fontSize: "0.8rem", fontWeight: "bold" }}>John Doe</div>
                      <div style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>Full Stack Developer</div>
                    </div>
                  )}
                </div>

                <div className={styles.mockPhoneNav}>
                  <div className={`${styles.mockPhoneNavItem} ${styles.mockPhoneNavItemActive}`} />
                  <div className={styles.mockPhoneNavItem} />
                  <div className={styles.mockPhoneNavItem} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className={styles.section} id="features">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{t.featuresTitle}</h2>
          <p className={styles.sectionSub}>{t.featuresSub}</p>
        </div>

        <div className={styles.featuresGrid}>
          {[
            { title: t.featUrlTitle, desc: t.featUrlDesc, icon: "⚡" },
            { title: t.featDesignTitle, desc: t.featDesignDesc, icon: "🎨" },
            { title: t.featPushTitle, desc: t.featPushDesc, icon: "🔔" },
            { title: t.featFirebaseTitle, desc: t.featFirebaseDesc, icon: "🔥" },
            { title: t.featAdsTitle, desc: t.featAdsDesc, icon: "💰" },
            { title: t.featQrTitle, desc: t.featQrDesc, icon: "📱" },
          ].map((feat, idx) => (
            <div key={idx} className={styles.featureCard}>
              <div className={styles.featIcon}>{feat.icon}</div>
              <h3 className={styles.featTitle}>{feat.title}</h3>
              <p className={styles.featDesc}>{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className={styles.section} id="pricing">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{t.pricingTitle}</h2>
          <p className={styles.sectionSub}>{t.pricingSub}</p>
        </div>

        <div className={styles.pricingToggleWrapper}>
          <span
            className={`${styles.pricingToggleLabel} ${!isAnnual ? styles.pricingToggleLabelActive : ""}`}
          >
            {t.billingMonthly}
          </span>
          <div
            className={`${styles.toggleSwitch} ${isAnnual ? styles.toggleSwitchActive : ""}`}
            onClick={() => setIsAnnual(!isAnnual)}
          >
            <div className={styles.toggleSwitchDot} />
          </div>
          <span
            className={`${styles.pricingToggleLabel} ${isAnnual ? styles.pricingToggleLabelActive : ""}`}
          >
            {t.billingAnnually}
          </span>
        </div>

        <div className={styles.pricingGrid}>
          {/* Free Plan */}
          <div className={styles.pricingCard}>
            <h3 className={styles.planName}>{t.planFreeName}</h3>
            <p className={styles.planDesc}>{t.planFreeDesc}</p>
            <div className={styles.planPriceWrapper}>
              <span className={styles.planPrice}>${t.planFreePrice}</span>
              <span className={styles.planCurrency}>/{isRtl ? "شهرياً" : "mo"}</span>
            </div>
            <div className={styles.planDivider} />
            <ul className={styles.planFeatures}>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featLimitedApps}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featBasicOptions}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featBrandWatermark}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featPushBasic}</span>
              </li>
              <li className={`${styles.planFeatureItem} ${styles.planFeatureDisabled}`}>
                <span className={styles.featureUnchecked}>✗</span>
                <span>{t.featAdMobDisable}</span>
              </li>
            </ul>
            <button className={styles.btnPricingChoose} onClick={() => setView("builder")}>
              {t.ctaChoose}
            </button>
          </div>

          {/* Pro Plan */}
          <div className={`${styles.pricingCard} ${styles.pricingCardPopular}`}>
            <span className={styles.popularBadge}>{t.planPopular}</span>
            <h3 className={styles.planName}>{t.planProName}</h3>
            <p className={styles.planDesc}>{t.planProDesc}</p>
            <div className={styles.planPriceWrapper}>
              <span className={styles.planPrice}>${getProPrice()}</span>
              <span className={styles.planCurrency}>/{isRtl ? "شهرياً" : "mo"}</span>
            </div>
            <div className={styles.planDivider} />
            <ul className={styles.planFeatures}>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featUnlimitedApps}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featNoWatermark}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featAdvancedOptions}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featPushUnlimited}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featAdMobEnable}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featFirebaseEnable}</span>
              </li>
            </ul>
            <button
              className={`${styles.btnPricingChoose} ${styles.btnPricingPopular}`}
              onClick={() => setView("builder")}
            >
              {t.ctaChoose}
            </button>
          </div>

          {/* Enterprise Plan */}
          <div className={styles.pricingCard}>
            <h3 className={styles.planName}>{t.planEntName}</h3>
            <p className={styles.planDesc}>{t.planEntDesc}</p>
            <div className={styles.planPriceWrapper}>
              <span className={styles.planPrice}>${getEntPrice()}</span>
              <span className={styles.planCurrency}>/{isRtl ? "شهرياً" : "mo"}</span>
            </div>
            <div className={styles.planDivider} />
            <ul className={styles.planFeatures}>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featUnlimitedApps}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featNoWatermark}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featAdvancedOptions}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featPushUnlimited}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featAdMobEnable}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featMultiAdmin}</span>
              </li>
              <li className={styles.planFeatureItem}>
                <span className={styles.featureChecked}>✓</span>
                <span>{t.featPrioritySupport}</span>
              </li>
            </ul>
            <button className={styles.btnPricingChoose} onClick={() => setView("builder")}>
              {t.ctaChoose}
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className={styles.section} id="faq">
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{t.faqTitle}</h2>
          <p className={styles.sectionSub}>{t.faqSub}</p>
        </div>

        <div className={styles.faqGrid}>
          {[
            { q: t.faqQ1, a: t.faqA1 },
            { q: t.faqQ2, a: t.faqA2 },
            { q: t.faqQ3, a: t.faqA3 },
            { q: t.faqQ4, a: t.faqA4 },
          ].map((faq, idx) => (
            <div key={idx} className={styles.faqItem}>
              <div className={styles.faqQuestionRow} onClick={() => toggleFaq(idx)}>
                <h4 className={styles.faqQuestion}>{faq.q}</h4>
                <span
                  className={styles.faqIcon}
                  style={{ transform: openFaq === idx ? "rotate(180deg)" : "rotate(0deg)" }}
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </div>
              <div className={`${styles.faqAnswer} ${openFaq === idx ? styles.faqAnswerActive : ""}`}>
                <div className={styles.faqAnswerContent}>{faq.a}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className={styles.section} style={{ padding: "2rem" }}>
        <div className={styles.ctaBanner}>
          <h2 className={styles.ctaBannerTitle}>{t.slogan}</h2>
          <p className={styles.ctaBannerDesc}>{t.heroSubheadline}</p>
          <button className={styles.btnPrimary} onClick={() => setView("builder")}>
            {t.ctaStart}
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrandColumn}>
            <div className={styles.logo}>
              <span>{t.brand}</span>
              <span className={styles.logoDot} />
            </div>
            <p className={styles.footerDesc}>{t.footerDesc}</p>
          </div>

          <div className={styles.footerLinksColumn}>
            <h4 className={styles.footerColTitle}>{isRtl ? "روابط سريعة" : "Quick Links"}</h4>
            <ul className={styles.footerLinks}>
              <li>
                <a className={styles.footerLink} onClick={() => setView("landing")}>
                  {t.navHome}
                </a>
              </li>
              <li>
                <a className={styles.footerLink} href="#features">
                  {t.featuresTitle}
                </a>
              </li>
              <li>
                <a className={styles.footerLink} href="#pricing">
                  {t.navPricing}
                </a>
              </li>
              <li>
                <a className={styles.footerLink} href="#faq">
                  {t.faqTitle}
                </a>
              </li>
            </ul>
          </div>

          <div className={styles.footerLinksColumn}>
            <h4 className={styles.footerColTitle}>{isRtl ? "الفئات المستهدفة" : "Target Segments"}</h4>
            <ul className={styles.footerLinks}>
              <li>
                <a className={styles.footerLink} href="#how-it-works">
                  {t.audEcom}
                </a>
              </li>
              <li>
                <a className={styles.footerLink} href="#how-it-works">
                  {t.audEdu}
                </a>
              </li>
              <li>
                <a className={styles.footerLink} href="#how-it-works">
                  {t.audCorp}
                </a>
              </li>
              <li>
                <a className={styles.footerLink} href="#how-it-works">
                  {t.audBlogs}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <div>{t.footerRights}</div>
          <div className={styles.footerSocials}>
            {["𝕏", "🌐", "💼", "📧"].map((social, idx) => (
              <span key={idx} className={styles.socialIcon}>
                {social}
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
