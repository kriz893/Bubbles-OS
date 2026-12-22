import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bubbles AI Studio",
  description: "Autonomous AI Web Application",
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased font-sans overflow-x-hidden"
    >
      <body className="min-h-full w-full flex flex-col overflow-x-hidden">
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}