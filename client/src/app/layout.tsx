import { Noto_Kufi_Arabic, Noto_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "../styles/figma-rcoc-hub.css";
import "../styles/gateway-home.css";

const notoSans = Noto_Sans({
  subsets: ["latin"],
  variable: "--font-noto-sans",
});
const notoKufi = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-kufi",
});

const dirhamFont = localFont({
  src: "../../node_modules/dirham/dist/fonts/dirham.woff2",
  display: "swap",
  variable: "--font-dirham",
  preload: true,
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${notoSans.variable} ${notoKufi.variable} ${dirhamFont.variable}`}
    >
      <body className="text-sm text-foreground antialiased">{children}</body>
    </html>
  );
}