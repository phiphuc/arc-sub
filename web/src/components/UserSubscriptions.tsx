"use client";

import {
  useReadContract,
  useAccount,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { formatUnits } from "viem";
import { arcSubAbi } from "@/lib/arcsubAbi";
import { CONTRACTS } from "@/lib/contracts";

function SubRow({ planId }: { planId: bigint }) {
  const { address } = useAccount();

  const { data: plan } = useReadContract({
    address: CONTRACTS.arcSub,
    abi: arcSubAbi,
    functionName: "plans",
    args: [planId],
  });

  const { data: sub } = useReadContract({
    address: CONTRACTS.arcSub,
    abi: arcSubAbi,
    functionName: "subscriptions",
    args: [planId, address!],
    query: { enabled: !!address },
  });

  const { data: hash, writeContract, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  if (!plan || !sub) return null;

  const [, merchant, , price, interval, name] = plan as [
    bigint, string, string, bigint, bigint, string, boolean
  ];
  const [, , nextPaymentAt, active, totalPaid, paymentCount] = sub as [
    bigint, string, bigint, boolean, bigint, bigint
  ];

  const intervalDays = Number(interval) / 86400;

  return (
    <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">
            {name}{" "}
            <span className="text-xs text-gray-600">#{planId.toString()}</span>
          </h3>
          <p className="text-xs text-gray-600 font-mono mt-0.5">
            Merchant: {merchant.slice(0, 6)}...{merchant.slice(-4)}
          </p>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded ${
            active
              ? "bg-green-50 text-green-600"
              : "bg-red-50 text-red-600"
          }`}
        >
          {active ? "Active" : "Cancelled"}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 text-sm">
        <div>
          <p className="text-gray-600 text-xs">Price</p>
          <p className="text-gray-900">
            {formatUnits(price, 6)} USDC /{" "}
            {intervalDays < 1 ? `${Number(interval)}s` : `${intervalDays}d`}
          </p>
        </div>
        <div>
          <p className="text-gray-600 text-xs">Total Paid</p>
          <p className="text-gray-900">{formatUnits(totalPaid, 6)} USDC</p>
        </div>
        <div>
          <p className="text-gray-600 text-xs">Payments</p>
          <p className="text-gray-900">{paymentCount.toString()}</p>
        </div>
        <div>
          <p className="text-gray-600 text-xs">Next Payment</p>
          <p className="text-gray-900">
            {active
              ? new Date(Number(nextPaymentAt) * 1000).toLocaleString()
              : "—"}
          </p>
        </div>
      </div>

      {active && !isSuccess && (
        <button
          onClick={() =>
            writeContract({
              address: CONTRACTS.arcSub,
              abi: arcSubAbi,
              functionName: "cancel",
              args: [planId],
            })
          }
          disabled={isPending || isConfirming}
          className="mt-3 px-4 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-sm rounded transition disabled:opacity-50"
        >
          {isPending
            ? "Confirm..."
            : isConfirming
              ? "Cancelling..."
              : "Cancel Subscription"}
        </button>
      )}

      {isSuccess && (
        <p className="mt-3 text-sm text-red-600">
          ✅ Subscription cancelled. TX: {hash?.slice(0, 10)}...
        </p>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-600">
          ❌ {(error as any)?.shortMessage || error.message}
        </p>
      )}
    </div>
  );
}

export function UserSubscriptions() {
  const { address } = useAccount();

  const { data: planIds, isLoading } = useReadContract({
    address: CONTRACTS.arcSub,
    abi: arcSubAbi,
    functionName: "getUserSubscribedPlans",
    args: [address!],
    query: { enabled: !!address },
  });

  if (!address) {
    return (
      <p className="text-gray-600">Connect wallet to see your subscriptions.</p>
    );
  }

  if (isLoading) {
    return <p className="text-gray-600">Loading subscriptions...</p>;
  }

  const ids = planIds as bigint[] | undefined;

  if (!ids || ids.length === 0) {
    return (
      <p className="text-gray-600">
        No subscriptions yet. Browse plans to subscribe!
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {ids.map((id) => (
        <SubRow key={id.toString()} planId={id} />
      ))}
    </div>
  );
}
