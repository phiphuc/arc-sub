"use client";

import { useReadContract, useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { formatUnits } from "viem";
import { arcSubAbi } from "@/lib/arcsubAbi";
import { CONTRACTS } from "@/lib/contracts";
import { useState } from "react";

interface PlanData {
  id: bigint;
  merchant: string;
  token: string;
  price: bigint;
  interval: bigint;
  name: string;
  active: boolean;
}

function SubscriberRow({
  planId,
  subscriber,
  merchantAddr,
}: {
  planId: bigint;
  subscriber: string;
  merchantAddr: string;
}) {
  const { address } = useAccount();
  const { data: sub } = useReadContract({
    address: CONTRACTS.arcSub,
    abi: arcSubAbi,
    functionName: "subscriptions",
    args: [planId, subscriber as `0x${string}`],
  });

  const { data: hash, writeContract, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  if (!sub) return null;

  const [, , nextPaymentAt, active, totalPaid, paymentCount] = sub as [
    bigint, string, bigint, boolean, bigint, bigint
  ];

  const isDue = active && BigInt(Math.floor(Date.now() / 1000)) >= nextPaymentAt;
  const isMerchant = address?.toLowerCase() === merchantAddr.toLowerCase();

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm">
      <div className="flex-1 min-w-0">
        <p className="font-mono text-xs text-gray-700 truncate">{subscriber}</p>
        <div className="flex gap-3 mt-1 text-xs text-gray-600">
          <span>{active ? "🟢 Active" : "🔴 Cancelled"}</span>
          <span>Paid: {formatUnits(totalPaid, 6)} USDC</span>
          <span>Count: {paymentCount.toString()}</span>
          {active && (
            <span>
              Next: {new Date(Number(nextPaymentAt) * 1000).toLocaleString()}
            </span>
          )}
        </div>
      </div>
      {isMerchant && active && (
        <button
          onClick={() =>
            writeContract({
              address: CONTRACTS.arcSub,
              abi: arcSubAbi,
              functionName: "charge",
              args: [subscriber as `0x${string}`, planId],
            })
          }
          disabled={!isDue || isPending || isConfirming}
          className={`ml-3 px-3 py-1 rounded text-xs font-medium transition ${
            isDue
              ? "bg-green-600 hover:bg-green-700 text-white"
              : "bg-gray-100 text-gray-400 cursor-not-allowed"
          }`}
        >
          {isPending
            ? "Confirm..."
            : isConfirming
              ? "Charging..."
              : isSuccess
                ? "✅ Charged"
                : isDue
                  ? "⚡ Charge Now"
                  : "Not Due"}
        </button>
      )}
    </div>
  );
}

function PlanRow({ planId }: { planId: bigint }) {
  const [showSubs, setShowSubs] = useState(false);

  const { data: plan } = useReadContract({
    address: CONTRACTS.arcSub,
    abi: arcSubAbi,
    functionName: "plans",
    args: [planId],
  });

  const { data: subscribers } = useReadContract({
    address: CONTRACTS.arcSub,
    abi: arcSubAbi,
    functionName: "getPlanSubscribers",
    args: [planId],
  });

  const { address } = useAccount();
  const { data: hash, writeContract, isPending } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash });

  if (!plan) return null;

  const [id, merchant, , price, interval, name, active] = plan as [
    bigint, string, string, bigint, bigint, string, boolean
  ];

  const intervalDays = Number(interval) / 86400;
  const subCount = (subscribers as string[])?.length ?? 0;

  return (
    <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">
            {name}{" "}
            <span className="text-xs text-gray-600">#{id.toString()}</span>
          </h3>
          <div className="flex gap-3 mt-1 text-sm text-gray-600">
            <span>{formatUnits(price, 6)} USDC</span>
            <span>/ {intervalDays < 1 ? `${Number(interval)}s` : `${intervalDays}d`}</span>
            <span>{active ? "🟢 Active" : "🔴 Inactive"}</span>
            <span>{subCount} subscriber{subCount !== 1 ? "s" : ""}</span>
          </div>
        </div>
        <div className="flex gap-2">
          {active && address?.toLowerCase() === merchant.toLowerCase() && (
            <button
              onClick={() =>
                writeContract({
                  address: CONTRACTS.arcSub,
                  abi: arcSubAbi,
                  functionName: "deactivatePlan",
                  args: [planId],
                })
              }
              disabled={isPending || isConfirming}
              className="px-3 py-1 text-xs bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded transition"
            >
              Deactivate
            </button>
          )}
          {subCount > 0 && (
            <button
              onClick={() => setShowSubs(!showSubs)}
              className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded transition"
            >
              {showSubs ? "Hide" : "Show"} Subscribers
            </button>
          )}
        </div>
      </div>

      {showSubs && subscribers && (subscribers as string[]).length > 0 && (
        <div className="mt-3 space-y-2">
          {(subscribers as string[]).map((s) => (
            <SubscriberRow
              key={s}
              planId={planId}
              subscriber={s}
              merchantAddr={merchant}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function MerchantPlans() {
  const { address } = useAccount();

  const { data: planIds, isLoading } = useReadContract({
    address: CONTRACTS.arcSub,
    abi: arcSubAbi,
    functionName: "getMerchantPlans",
    args: [address!],
    query: { enabled: !!address },
  });

  if (!address) {
    return <p className="text-gray-600">Connect wallet to see your plans.</p>;
  }

  if (isLoading) {
    return <p className="text-gray-600">Loading plans...</p>;
  }

  const ids = planIds as bigint[] | undefined;

  if (!ids || ids.length === 0) {
    return (
      <p className="text-gray-600">
        No plans yet. Create your first plan above!
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {ids.map((id) => (
        <PlanRow key={id.toString()} planId={id} />
      ))}
    </div>
  );
}
