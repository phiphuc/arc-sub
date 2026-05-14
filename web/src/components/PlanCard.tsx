"use client";

import {
  useReadContract,
  useAccount,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { formatUnits, parseUnits } from "viem";
import { arcSubAbi } from "@/lib/arcsubAbi";
import { usdcAbi } from "@/lib/usdcAbi";
import { CONTRACTS } from "@/lib/contracts";

export function PlanCard({ planId }: { planId: bigint }) {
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

  const { data: allowance } = useReadContract({
    address: CONTRACTS.usdc,
    abi: usdcAbi,
    functionName: "allowance",
    args: [address!, CONTRACTS.arcSub],
    query: { enabled: !!address },
  });

  // Approve tx
  const {
    data: approveHash,
    writeContract: writeApprove,
    isPending: approvePending,
  } = useWriteContract();
  const { isLoading: approveConfirming, isSuccess: approveSuccess } =
    useWaitForTransactionReceipt({ hash: approveHash });

  // Subscribe tx
  const {
    data: subHash,
    writeContract: writeSub,
    isPending: subPending,
    error: subError,
  } = useWriteContract();
  const { isLoading: subConfirming, isSuccess: subSuccess } =
    useWaitForTransactionReceipt({ hash: subHash });

  if (!plan) return null;

  const [id, merchant, , price, interval, name, active] = plan as [
    bigint,
    string,
    string,
    bigint,
    bigint,
    string,
    boolean
  ];

  if (!active) return null; // Don't show inactive plans

  const intervalDays = Number(interval) / 86400;
  const isOwnPlan = address?.toLowerCase() === merchant.toLowerCase();
  const isSubscribed = sub ? (sub as [bigint, string, bigint, boolean, bigint, bigint])[3] : false;
  const currentAllowance = (allowance as bigint) ?? 0n;
  const needsApproval = currentAllowance < price;

  return (
    <div className="p-5 bg-white border border-gray-200 rounded-lg hover:border-gray-300 shadow-sm transition">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{name}</h3>
          <p className="text-xs text-gray-600 font-mono mt-0.5">
            by {merchant.slice(0, 6)}...{merchant.slice(-4)}
          </p>
        </div>
        <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded">
          #{id.toString()}
        </span>
      </div>

      <div className="flex items-baseline gap-1 mb-4">
        <span className="text-2xl font-bold text-gray-900">
          {formatUnits(price, 6)}
        </span>
        <span className="text-gray-600 text-sm">USDC</span>
        <span className="text-gray-600 text-sm">
          / {intervalDays < 1 ? `${Number(interval)}s` : `${intervalDays}d`}
        </span>
      </div>

      {!address && (
        <p className="text-sm text-gray-600">Connect wallet to subscribe</p>
      )}

      {address && isOwnPlan && (
        <p className="text-sm text-gray-600">
          This is your plan — manage it from Merchant dashboard
        </p>
      )}

      {address && !isOwnPlan && isSubscribed && (
        <p className="text-sm text-green-600">✅ Already subscribed</p>
      )}

      {address && !isOwnPlan && !isSubscribed && subSuccess && (
        <p className="text-sm text-green-600">✅ Subscribed! Check your dashboard.</p>
      )}

      {address && !isOwnPlan && !isSubscribed && !subSuccess && (
        <div className="space-y-2">
          {needsApproval && !approveSuccess ? (
            <button
              onClick={() =>
                writeApprove({
                  address: CONTRACTS.usdc,
                  abi: usdcAbi,
                  functionName: "approve",
                  args: [CONTRACTS.arcSub, parseUnits("1000000", 6)], // Approve 1M USDC
                })
              }
              disabled={approvePending || approveConfirming}
              className="w-full py-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 text-white rounded-lg font-medium transition text-sm"
            >
              {approvePending
                ? "Confirm in wallet..."
                : approveConfirming
                  ? "Approving..."
                  : "1️⃣ Approve USDC"}
            </button>
          ) : (
            <button
              onClick={() =>
                writeSub({
                  address: CONTRACTS.arcSub,
                  abi: arcSubAbi,
                  functionName: "subscribe",
                  args: [planId],
                })
              }
              disabled={subPending || subConfirming}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition text-sm"
            >
              {subPending
                ? "Confirm in wallet..."
                : subConfirming
                  ? "Subscribing..."
                  : `Subscribe — ${formatUnits(price, 6)} USDC`}
            </button>
          )}

          {subError && (
            <p className="text-xs text-red-600">
              ❌ {(subError as any)?.shortMessage || subError.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
