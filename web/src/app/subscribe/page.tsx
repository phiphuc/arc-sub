"use client";

import { useReadContract } from "wagmi";
import { arcSubAbi } from "@/lib/arcsubAbi";
import { CONTRACTS } from "@/lib/contracts";
import { PlanCard } from "@/components/PlanCard";

export default function SubscribePage() {
  const { data: planCount, isLoading } = useReadContract({
    address: CONTRACTS.arcSub,
    abi: arcSubAbi,
    functionName: "getPlanCount",
  });

  const count = planCount ? Number(planCount as bigint) : 0;
  const planIds = Array.from({ length: count }, (_, i) => BigInt(i));

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">📋 Browse Plans</h1>
      <p className="text-gray-600 mb-8">
        Find a subscription plan and subscribe with USDC.
      </p>

      {isLoading && <p className="text-gray-600">Loading plans...</p>}

      {!isLoading && count === 0 && (
        <p className="text-gray-600">
          No plans available yet. Check back soon!
        </p>
      )}

      {!isLoading && count > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {planIds.map((id) => (
            <PlanCard key={id.toString()} planId={id} />
          ))}
        </div>
      )}
    </div>
  );
}
