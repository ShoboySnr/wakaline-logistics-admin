"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calculator, MapPin, Printer, Save, TriangleAlert } from "lucide-react";
import { useZoningPrice, useSaveZoningPrices, type ZoningResult } from "@/src/api/metter";
import { formatNaira } from "@/src/helpers/format";
import { errorMessage } from "@/src/helpers/request";
import useNotify from "@/src/hooks/useNotify";
import DocumentTitle from "@/src/components/atoms/DocumentTitle";
import LoadingSpinner from "@/src/components/atoms/LoadingSpinner";
import AddressAutocomplete from "@/src/components/atoms/AddressAutocomplete";

function ZoningContent() {
  const notify = useNotify();
  const zoning = useZoningPrice();
  const saveZoning = useSaveZoningPrices();
  const [pickup, setPickup] = useState("");
  const [result, setResult] = useState<ZoningResult | null>(null);
  const [prices, setPrices] = useState<Record<string, string>>({});

  const run = async () => {
    if (pickup.trim().length < 3) {
      notify.error("Enter a pickup location");
      return;
    }
    setResult(null);
    try {
      const data = await zoning.mutateAsync({ pickup_address: pickup.trim() });
      const init: Record<string, string> = {};
      data.zones.forEach((z) => { init[z.zone] = z.price != null ? String(z.price) : ""; });
      setPrices(init);
      setResult(data);
    } catch (e) {
      notify.error(errorMessage(e));
    }
  };

  const save = async () => {
    if (!result?.pickup.zone) {
      notify.error("Pickup zone was not recognized, so prices cannot be saved.");
      return;
    }
    const payload = result.zones.map((z) => ({
      delivery_zone: z.zone,
      price: prices[z.zone] === "" || prices[z.zone] == null ? null : Number(prices[z.zone]),
    }));
    try {
      await saveZoning.mutateAsync({ pickup_zone: result.pickup.zone, prices: payload });
      notify.success("Zone prices saved");
    } catch (e) {
      notify.error(errorMessage(e));
    }
  };

  const canSave = !!result?.pickup.zone;

  return (
    <div className="space-y-6">
      <DocumentTitle title="Zoning Pricing" />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/dashboard/metter" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary mb-1 print:hidden">
            <ArrowLeft className="w-4 h-4" /> Metter
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            <span className="print:hidden">Zoning Pricing</span>
            <span className="hidden print:inline">Waka Line Logistics Zone Pricing</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 print:hidden">Set the delivery price from a pickup zone to every delivery zone, then save.</p>
        </div>
      </div>

      <div className="card p-5 print:hidden">
        <label className="label">Pickup location</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <AddressAutocomplete id="zoning_pickup" value={pickup} onChange={setPickup} placeholder="e.g. Ikeja, Yaba, Lekki Phase 1" className="input flex-1" />
          <button onClick={run} disabled={zoning.isPending} className="btn-primary sm:w-auto">
            <Calculator className="w-4 h-4" />
            {zoning.isPending ? "Loading..." : "Load zones"}
          </button>
        </div>
      </div>

      {result && (
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex items-start justify-between gap-3 print:hidden">
            <div className="flex items-start gap-3 min-w-0">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">Delivery prices from</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white break-words">{result.pickup.formatted_address}</p>
                <p className="text-xs text-primary">{result.pickup.zone ?? "Zone not detected"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 print:hidden">
              <button onClick={() => window.print()} className="btn-secondary">
                <Printer className="w-4 h-4" /> Print
              </button>
              <button onClick={save} disabled={!canSave || saveZoning.isPending} className="btn-primary">
                <Save className="w-4 h-4" /> {saveZoning.isPending ? "Saving..." : "Save prices"}
              </button>
            </div>
          </div>

          {!canSave && (
            <div className="mx-5 mt-4 flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-700 dark:text-amber-300 print:hidden">
              <TriangleAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>The pickup location did not match a known zone, so prices can&apos;t be saved. Try a clearer area name (e.g. &quot;Ikeja&quot;).</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/40">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">Zone</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap print:hidden">Distance</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">Price (₦)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {result.zones.map((z) => {
                  const isPickupZone = result.pickup.zone === z.zone;
                  return (
                    <tr key={z.code} className={isPickupZone ? "bg-primary/5" : "hover:bg-gray-50 dark:hover:bg-gray-700/40"}>
                      <td className="px-4 py-3 max-w-md">
                        <div className="flex items-center gap-2">
                          <span className="grid place-items-center w-6 h-6 shrink-0 rounded-full bg-primary text-white text-xs font-bold">{z.code}</span>
                          <span className="text-gray-900 dark:text-gray-100">{z.title}</span>
                          {isPickupZone && <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-primary/10 text-primary">Pickup zone</span>}
                        </div>
                        <p className="mt-1 ml-8 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{z.areas}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300 whitespace-nowrap align-top print:hidden">{z.distance_km != null ? `${z.distance_km} km` : "-"}</td>
                      <td className="px-4 py-3 align-top">
                        <input
                          type="number"
                          min={0}
                          className="input w-32 print:hidden"
                          value={prices[z.zone] ?? ""}
                          placeholder={z.calculated_fee != null ? String(z.calculated_fee) : "0"}
                          onChange={(e) => setPrices((p) => ({ ...p, [z.zone]: e.target.value }))}
                        />
                        <span className="hidden print:inline font-semibold text-gray-900">
                          {prices[z.zone] ? formatNaira(Number(prices[z.zone])) : "-"}
                        </span>
                        <p className="mt-1 text-[11px] text-gray-400 print:hidden">
                          {z.saved_price != null ? "Saved" : z.calculated_fee != null ? `Suggested ${formatNaira(z.calculated_fee)}` : "Unavailable"}
                        </p>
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
