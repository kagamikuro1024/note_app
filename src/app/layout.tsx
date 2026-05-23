import type { Metadata } from "next";
import { Playfair_Display, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "../components/providers/ThemeProvider";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Desk — Vintage Local Journal",
  description: "A beautiful, analog-inspired, local-first Todo & Markdown note application.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jetbrainsMono.variable} h-full antialiased font-mono`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-amber selection:text-ink">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}


