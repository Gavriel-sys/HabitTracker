import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { ClientProviders } from "@/components/layout/ClientProviders";
import { RegisterSW } from "@/components/pwa/RegisterSW";
import { ReminderScheduler } from "@/components/pwa/ReminderScheduler";

export const metadata: Metadata = {
  title: {
    default: "HabitTracker",
    template: "%s | HabitTracker",
  },
  description: "Pelacak kebiasaan lokal — streak, heatmap, dan statistik.",
  applicationName: "HabitTracker",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "HabitTracker",
  },
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#11130f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <ClientProviders>
          <AppShell>{children}</AppShell>
        </ClientProviders>
        <RegisterSW />
        <ReminderScheduler />
      </body>
    </html>
  );
}
