"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calculator, MapPin, Printer } from "lucide-react";
import { useZoningPrice, type ZoningResult } from "@/src/api/metter";
import { formatNaira } from "@/src/helpers/format";
import { errorMessage } from "@/src/helpers/request";
import useNotify from "@/src/hooks/useNotify";
import DocumentTitle from "@/src/components/atoms/DocumentTitle";
import LoadingSpinner from "@/src/components/atoms/LoadingSpinner";
import AddressAutocomplete from "@/src/components/atoms/AddressAutocomplete";

function ZoningContent() {
  const notify = useNotify();
  const zoning = useZoningPrice();
  const [pickup, setPickup] = useState("");
  const [result, setResult] = useState<ZoningResult | null>(null);

  const run = async () => {
    if (pickup.trim().length < 3) {
      notify.error("Enter a pickup location");
      return;
    }
    setResult(null);
    try {
      const data = await zoning.mutateAsync({ pickup_address: pickup.trim() });
      setResult(data);
    } catch (e) {
      notify.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-6">
      <DocumentTitle title="Zoning Pricing" />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/dashboard/metter" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary mb-1 print:hidden">
            <ArrowLeft className="w-4 h-4" /> Metter
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Zoning Pricing</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Enter one pickup location to see the delivery fee to every zone.</p>
        </div>
      </div>

      <div className="card p-5 print:hidden">
        <label className="label">Pickup location</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <AddressAutocomplete id="zoning_pickup" value={pickup} onChange={setPickup} placeholder="e.g. Ikeja, Yaba, Lekki Phase 1" className="input flex-1" />
          <button onClick={run} disabled={zoning.isPending} className="btn-primary sm:w-auto">
            <Calculator className="w-4 h-4" />
            {zoning.isPending ? "Calculating..." : "Calculate zones"}
          </button>
        </div>
      </div>

      {result && (
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">Delivery fees from</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white break-words">{result.pickup.formatted_address}</p>
                <p className="text-xs text-primary">{result.pickup.zone ?? "Zone not detected"}</p>
              </div>
            </div>
            <button onClick={() => window.print()} className="btn-secondary print:hidden shrink-0">
              <Printer className="w-4 h-4" /> Print
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/40">
                <tr>
                  {["Zone", "Distance", "Delivery fee"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {result.zones.map((z) => {
                  const isPickupZone = result.pickup.zone === `Zone ${z.code}`;
                  return (
                    <tr key={z.code} className={isPickupZone ? "bg-primary/5" : "hover:bg-gray-50 dark:hover:bg-gray-700/40"}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="grid place-items-center w-6 h-6 shrink-0 rounded-full bg-primary text-white text-xs font-bold">{z.code}</span>
                          <span className="text-gray-900 dark:text-gray-100">{z.title}</span>
                          {isPickupZone && <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-primary/10 text-primary">Pickup zone</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300 whitespace-nowrap">{z.distance_km != null ? `${z.distance_km} km` : "—"}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                        {z.available && z.delivery_fee != null ? formatNaira(z.delivery_fee) : <span className="text-gray-400">Unavailable</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ZoningPricingPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ZoningContent />
    </Suspense>
  );
}
