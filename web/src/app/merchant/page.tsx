"use client";

import { useAccount } from "wagmi";
import { CreatePlanForm } from "@/components/CreatePlanForm";
import { MerchantPlans } from "@/components/MerchantPlans";
import { useState } from "react";

export default function MerchantPage() {
  const { address } = useAccount();
  const [refreshKey, setRefreshKey] = useState(0);

  if (!address) {
    return (
      <div className="text-center py-16">
        <h1 className="text-3xl font-bold mb-4">🏪 Merchant Dashboard</h1>
        <p className="text-gray-600">Connect your wallet to get started.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">🏪 Merchant Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4 text-indigo-600">
            Create New Plan
          </h2>
          <div className="p-5 bg-white border border-gray-200 rounded-lg shadow-sm">
            <CreatePlanForm
              onSuccess={() => setRefreshKey((k) => k + 1)}
            />
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4 text-indigo-600">
            Your Plans
          </h2>
          <MerchantPlans key={refreshKey} />
        </div>
      </div>
    </div>
  );
}
