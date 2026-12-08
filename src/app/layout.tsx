import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// One family, three weights: lighter on slow phones, and a cleaner look.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "700", "800"], display: "swap", variable: "--font-body" });

const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-logo" });

export const metadata: Metadata = {
  title: "Naijaflix: classic Nollywood in one place",
  description: "Find and watch classic Nollywood films and comedy. Free, no signup.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

// Sets the saved theme before first paint so there is no flash.
const themeScript = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${bebas.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
