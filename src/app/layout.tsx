import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Growventra AI — Your AI Sales Development Agent",
  description:
    "Find leads, research prospects, and send personalized cold outreach on autopilot. The AI SDR for startups, agencies, and B2B teams.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans">
        {children}
        <Toaster theme="dark" position="top-right" richColors />
      </body>
    </html>
  );
}
