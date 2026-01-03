import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/blackbirdtheme/ThemeContext";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const basePathFromEnv = (process.env.NEXT_PUBLIC_BASE_PATH || "").trim();
const basePath = basePathFromEnv === "/" ? "" : basePathFromEnv.replace(/\/+$/, "");

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NoteBoard",
  description: "Official board management platform for Blackbird Company",
  manifest: `${basePath || ""}/manifest.webmanifest`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#DB2777",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} antialiased font-sans`}
      >
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
