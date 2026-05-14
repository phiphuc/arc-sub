"use client";

import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseUnits } from "viem";
import { arcSubAbi } from "@/lib/arcsubAbi";
import { CONTRACTS } from "@/lib/contracts";

export function CreatePlanForm({ onSuccess }: { onSuccess?: () => void }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [intervalDays, setIntervalDays] = useState("");

  const { data: hash, writeContract, isPending, error } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !intervalDays) return;

    const priceWei = parseUnits(price, 6); // USDC has 6 decimals
    const intervalSeconds = BigInt(Math.floor(parseFloat(intervalDays) * 86400));

    writeContract({
      address: CONTRACTS.arcSub,
      abi: arcSubAbi,
      functionName: "createPlan",
      args: [name, CONTRACTS.usdc, priceWei, intervalSeconds],
    });
  };

  if (isSuccess) {
    return (
      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
        <p className="text-green-700 font-medium">✅ Plan created!</p>
        <p className="text-xs text-gray-600 mt-1 break-all">TX: {hash}</p>
        <button
          onClick={() => {
            setName("");
            setPrice("");
            setIntervalDays("");
            onSuccess?.();
          }}
          className="mt-3 text-sm text-indigo-600 hover:text-indigo-700"
        >
          Create another plan →
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm text-gray-600 mb-1">Plan Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Pro API Plan"
          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:border-indigo-600 focus:outline-none"
          required
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">
          Price (USDC)
        </label>
        <input
          type="number"
          step="0.01"
          min="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="10.00"
          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:border-indigo-600 focus:outline-none"
          required
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">
          Interval (days)
        </label>
        <input
          type="number"
          step="0.001"
          min="0.001"
          value={intervalDays}
          onChange={(e) => setIntervalDays(e.target.value)}
          placeholder="30"
          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:border-indigo-600 focus:outline-none"
          required
        />
      </div>

      {error && (
        <p className="text-sm text-red-600">
          ❌ {(error as any)?.shortMessage || error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending || isConfirming}
        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-medium transition"
      >
        {isPending
          ? "Confirm in wallet..."
          : isConfirming
            ? "Confirming..."
            : "Create Plan"}
      </button>
    </form>
  );
}
