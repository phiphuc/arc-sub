import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/providers";
import { ConnectWallet } from "@/components/ConnectWallet";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ArcSub — USDC Subscription Manager",
  description: "Recurring USDC payments on Arc",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Providers>
          <nav className="border-b border-gray-200 bg-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link
                href="/"
                className="text-xl font-bold text-indigo-600 hover:text-indigo-700"
              >
                ArcSub
              </Link>
              <div className="flex gap-4 text-sm">
                <Link
                  href="/merchant"
                  className="text-gray-600 hover:text-gray-900 transition"
                >
                  Merchant
                </Link>
                <Link
                  href="/subscribe"
                  className="text-gray-600 hover:text-gray-900 transition"
                >
                  Plans
                </Link>
                <Link
                  href="/dashboard"
                  className="text-gray-600 hover:text-gray-900 transition"
                >
                  Dashboard
                </Link>
              </div>
            </div>
            <ConnectWallet />
          </nav>
          <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
