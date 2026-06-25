import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ApexCMMS — Enterprise Maintenance Management System",
  description: "Computerized Maintenance Management System for managing assets, work orders, preventive maintenance, spare parts inventory, and technician scheduling.",
  keywords: ["CMMS", "maintenance", "work orders", "asset management", "preventive maintenance"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
