import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AnalyticsProvider } from "@/components/analytics/AnalyticsProvider";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { getPublicEnv } from "@/lib/env";
// @ts-expect-error -- Next.js handles global CSS imports without a TypeScript module declaration.
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const publicEnv = getPublicEnv();

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.siteUrl),
  title: {
    default: "PromptChanic — Master AI Prompting | Early Access Waitlist",
    template: "%s | PromptChanic",
  },
  description:
    "Join the PromptChanic waitlist for early access to our AI Prompt Enhancer, Framework Mode, 20,000+ Prompt Library, Prompt Skills Arena, and AI Tool Shortcuts Hub.",
  openGraph: {
    type: "website",
    siteName: "PromptChanic",
    title: "PromptChanic — Write Clearer Prompts. Master Every AI Tool.",
    description:
      "One platform uniting a Prompt Enhancer, Prompt Library, Prompt Skills Arena, and AI Tool Shortcuts Hub.",
    url: publicEnv.siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptChanic — Early Access Waitlist",
    description:
      "Join the waitlist for Prompt Enhancer, Prompt Library, Prompt Skills Arena, and AI Tool Shortcuts Hub.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var t = localStorage.getItem('pg-theme');
                  document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
                } catch(e) {
                  document.documentElement.setAttribute('data-theme', 'dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-bg-primary text-text-primary antialiased">
        <ThemeProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-foreground"
          >
            Skip to main content
          </a>
          <AnalyticsProvider />
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
