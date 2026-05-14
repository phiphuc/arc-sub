"use client";

import Link from "next/link";
import { useAccount } from "wagmi";

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
      <h1 className="text-5xl font-bold mb-4">
        <span className="text-indigo-600">Arc</span>Sub
      </h1>
      <p className="text-xl text-gray-700 mb-2 max-w-lg">
        Recurring USDC payments on Arc for SaaS, creators, communities, and AI
        agents.
      </p>
      <p className="text-sm text-gray-500 mb-10">
        Stablecoin-native subscription infrastructure — no KYC, no 2.9% fees,
        fully onchain.
      </p>

      <div className="flex gap-4 flex-wrap justify-center">
        <Link
          href="/merchant"
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition"
        >
          🏪 Merchant Dashboard
        </Link>
        <Link
          href="/subscribe"
          className="px-6 py-3 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 rounded-lg font-medium transition"
        >
          📋 Browse Plans
        </Link>
        <Link
          href="/dashboard"
          className="px-6 py-3 bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 rounded-lg font-medium transition"
        >
          📊 My Subscriptions
        </Link>
      </div>

      {!isConnected && (
        <p className="mt-8 text-sm text-amber-600">
          ⚠️ Connect your wallet to get started
        </p>
      )}

      <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left max-w-3xl">
        <div className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
          <h3 className="font-semibold text-indigo-600 mb-2">💰 USDC Native</h3>
          <p className="text-sm text-gray-600">
            Pay and get paid in USDC. No volatile gas tokens.
          </p>
        </div>
        <div className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
          <h3 className="font-semibold text-indigo-600 mb-2">⚡ Sub-Second</h3>
          <p className="text-sm text-gray-600">
            Arc&apos;s fast finality means instant subscription confirmations.
          </p>
        </div>
        <div className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
          <h3 className="font-semibold text-indigo-600 mb-2">🔒 Onchain</h3>
          <p className="text-sm text-gray-600">
            Fully transparent. Every payment is auditable onchain.
          </p>
        </div>
      </div>
    </div>
  );
}
