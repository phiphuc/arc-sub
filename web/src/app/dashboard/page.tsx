"use client";

import { useAccount, useReadContract } from "wagmi";
import { formatUnits } from "viem";
import { usdcAbi } from "@/lib/usdcAbi";
import { CONTRACTS } from "@/lib/contracts";
import { UserSubscriptions } from "@/components/UserSubscriptions";

export default function DashboardPage() {
  const { address } = useAccount();

  const { data: balance } = useReadContract({
    address: CONTRACTS.usdc,
    abi: usdcAbi,
    functionName: "balanceOf",
    args: [address!],
    query: { enabled: !!address },
  });

  if (!address) {
    return (
      <div className="text-center py-16">
        <h1 className="text-3xl font-bold mb-4">📊 My Subscriptions</h1>
        <p className="text-gray-600">Connect your wallet to view your subscriptions.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">📊 My Subscriptions</h1>
      <p className="text-gray-600 mb-6">
        Manage your active subscriptions and view payment history.
      </p>

      {balance !== undefined && (
        <div className="mb-8 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
          <p className="text-sm text-gray-600">USDC Balance</p>
          <p className="text-2xl font-bold text-gray-900">
            {formatUnits(balance as bigint, 6)} USDC
          </p>
        </div>
      )}

      <UserSubscriptions />
    </div>
  );
}
