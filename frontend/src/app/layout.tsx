import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "HP Navigator — Product Universe",
  description: "Explore HP's complete product lineup, lifecycle status, specs, and generation family trees.",
  openGraph: {
    title: "HP Navigator",
    description: "HP product lifecycle and specs database",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0A0F1E] text-[#E8EDF5] antialiased min-h-screen">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
