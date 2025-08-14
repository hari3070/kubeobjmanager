import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kubernetes Object Manager",
  description: "Create and validate Kubernetes objects with a user-friendly interface",
  keywords: ["Kubernetes", "K8s", "YAML", "DevOps", "Container", "Orchestration"],
  authors: [{ name: "Kubernetes Object Manager" }],
  openGraph: {
    title: "Kubernetes Object Manager",
    description: "Create and validate Kubernetes objects with a user-friendly interface",
    url: "https://yourusername.github.io/kubernetes-object-manager",
    siteName: "Kubernetes Object Manager",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kubernetes Object Manager",
    description: "Create and validate Kubernetes objects with a user-friendly interface",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <base href="/kubeobjmanager/" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
