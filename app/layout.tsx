import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import NavBar from "@/components/NavBar";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "StickerSnap — turn anything into a sticker",
  description: "Snap a photo of any object and turn it into a shareable sticker in seconds.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "StickerSnap",
  },
};

export const viewport: Viewport = {
  themeColor: "#FF5FA2",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <head>
          <link
            href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"
            rel="stylesheet"
          />
        </head>
        <body className="font-body min-h-screen pb-24">
          <ServiceWorkerRegister />
          {children}
          <NavBar />
        </body>
      </html>
    </ClerkProvider>
  );
}
