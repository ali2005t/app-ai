import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AppForge AI | حوّل موقعك إلى تطبيق أندرويد احترافي خلال دقائق",
  description: "المنصة الذكية الحديثة لإنشاء تطبيقات أندرويد احترافية من روابط المواقع والمتاجر الإلكترونية دون كود.",
  keywords: ["تحويل المواقع لتطبيقات", "تطبيقات أندرويد بدون كود", "AppForge AI", "AppForge", "Convert website to APK", "No-code app builder"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#060813",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar">
      <body>{children}</body>
    </html>
  );
}
