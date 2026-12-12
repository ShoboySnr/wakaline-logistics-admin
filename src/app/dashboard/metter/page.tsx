"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { Calculator, LayoutGrid, MapPin, Navigation, Package } from "lucide-react";
import { useCalculateMetter, type MetterResult } from "@/src/api/metter";
import { formatNaira } from "@/src/helpers/format";
import { errorMessage } from "@/src/helpers/request";
import useNotify from "@/src/hooks/useNotify";
import DocumentTitle from "@/src/components/atoms/DocumentTitle";
import LoadingSpinner from "@/src/components/atoms/LoadingSpinner";
import AddressAutocomplete from "@/src/components/atoms/AddressAutocomplete";

const ZONES: { code: string; title: string; areas: string }[] = [
  { code: "A", title: "Mainland — Ikeja & Alimosho", areas: "Ikeja, Allen, Alausa, Oregun, Opebi, Agege, Dopemu, Ogba, Omole, Iju, Abule Egba, Ikotun, Egbeda, Idimu, Igando, Ayobo, Ipaja, Akowonjo, Alagbado, Gowon Estate" },
  { code: "B", title: "Mainland — Ketu & Gbagada", areas: "Ketu, Alapere, Ojota, Ogudu, Kosofe, Maryland, Mende, Gbagada, Magodo, Shangisha, Anthony, Palmgroove, Onipanu, Fadeyi, Shomolu, Bariga, Oworonshoki, Ilupeju, Mushin, Mile 12" },
  { code: "C", title: "Mainland — Yaba, Surulere & Ebute Metta", areas: "Yaba, Surulere, Ojuelegba, Lawanson, Costain, Eric Moore, Bode Thomas, Ebute Metta, Oyingbo, Ijora" },
  { code: "D", title: "Mainland — Festac & Mile 2", areas: "Festac, Amuwo Odofin, Mile 2, Apple Junction, Ago Palace" },
  { code: "E", title: "Island — VI, Ikoyi & Lagos Island", areas: "Ikoyi, Banana Island, Parkview, Osborne, Falomo, Obalende, Victoria Island, Adeola Odeku, Ozumba Mbadiwe, Oniru, Lagos Island, Marina, CMS, Onikan, Balogun, Idumota" },
  { code: "F", title: "Island — Lekki Phase 1 & 2, VGC & Chevron", areas: "Lekki Phase 1 & 2, Ikate, Elegushi, Ilasan, Osapa London, Igbo Efon, Idado, Agungi, VGC, Ikota, Chevron, Orchid Road" },
  { code: "G", title: "Island — Sangotedo, Epe & Ibeju-Lekki", areas: "Sangotedo, Monastery, Novare Mall, Awoyaya, Abijo, Epe, Ibeju-Lekki, Bogije, Eleko, Dangote Refinery, Lekki Free Zone" },
  { code: "H", title: "Interstate — Berger & Ojodu", areas: "Ojodu, Akiode, Berger, Ojodu Berger, Warewa, Arepo, Magboro" },
  { code: "I", title: "Interstate — Ikorodu & Ota", areas: "Ikorodu, Agric, Owutu, Ijede, Imota, Ibeshe, Ota, Agbara, Lusada, Ijoko, Toll Gate, Ogijo" },
  { code: "J", title: "Mainland — Ojo & Badagry Axis", areas: "Satellite Town, Alaba, Ojo, Okokomaiko, Badagry, Ajangbadi, Iyana Iba" },
  { code: "K", title: "Island — Ajah & Alpha Beach", areas: "Ajah, Badore, Abraham Adesanya, Lekki Gardens, Alpha Beach" },
  { code: "L", title: "Mainland — Oshodi, Isolo & Apapa", areas: "Oshodi, Bolade, Shogunle, Isolo, Okota, Ejigbo, Cele, Ajao Estate, Bucknor, Apapa, Ajegunle, Kirikiri, Orile, Tincan" },
];

function MetterContent() {
  const notify = useNotify();
  const calculate = useCalculateMetter();
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [result, setResult] = useState<MetterResult | null>(null);

  const run = async () => {
    if (pickup.trim().length < 3 || dropoff.trim().length < 3) {
      notify.error("Enter both a pickup and dropoff location");
      return;
    }
    setResult(null);
    try {
      const data = await calculate.mutateAsync({ pickup_address: pickup.trim(), dropoff_address: dropoff.trim() });
      setResult(data);
    } catch (e) {
      notify.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-6">
      <DocumentTitle title="Metter" />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Metter</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Calculate a bike-courier delivery fee by pickup and dropoff zones.</p>
        </div>
        <Link href="/dashboard/metter/zoning" className="btn-secondary">
          <LayoutGrid className="w-4 h-4" />
          Zoning Pricing
        </Link>
      </div>

      <div className="card p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Pickup location</label>
            <AddressAutocomplete id="metter_pickup" value={pickup} onChange={setPickup} placeholder="e.g. Ikeja, Ogba, Lekki Phase 1" className="input" />
          </div>
          <div>
            <label className="label">Dropoff location</label>
            <AddressAutocomplete id="metter_dropoff" value={dropoff} onChange={setDropoff} placeholder="e.g. Lekki Phase 1, Surulere, Victoria Island" className="input" />
          </div>
        </div>
        <button onClick={run} disabled={calculate.isPending} className="btn-primary mt-4">
          <Calculator className="w-4 h-4" />
          {calculate.isPending ? "Checking price..." : "Calculate"}
        </button>
      </div>

      {result && (
        <div className="card">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Metter reading</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Zone-based delivery fee for this route.</p>
          </div>
          <div className="p-5 space-y-4">
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500">Pickup</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white break-words">{result.pickup.formatted_address}</p>
                  <p className="text-xs text-primary">{result.pickup.zone}</p>
                </div>
              </div>
              <div className="my-3 ml-2 h-5 border-l-2 border-dashed border-gray-300 dark:border-gray-600" />
              <div className="flex items-start gap-3">
                <Navigation className="w-4 h-4 mt-0.5 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500">Dropoff</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white break-words">{result.delivery.formatted_address}</p>
                  <p className="text-xs text-primary">{result.delivery.zone}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <p className="text-xs font-medium text-gray-500">Distance</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{result.distance_km}<span className="text-base ml-1">km</span></p>
              </div>
              <div className="rounded-lg bg-primary p-4 text-white">
                <p className="text-xs font-medium text-white/80">Delivery fee</p>
                <p className="text-2xl font-bold">{formatNaira(result.delivery_fee)}</p>
                {result.batch_discount ? <p className="text-xs text-white/80">incl. {result.batch_discount.percent}% batch discount</p> : null}
              </div>
            </div>

            <Link
              href={`/dashboard/orders/new?pickup=${encodeURIComponent(result.pickup.formatted_address)}&dropoff=${encodeURIComponent(result.delivery.formatted_address)}`}
              className="btn-secondary"
            >
              <Package className="w-4 h-4" />
              Create order with these addresses
            </Link>
          </div>
        </div>
      )}

      <div className="card p-5">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Delivery zones</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Lagos is split into 12 zones. The fee is based on the pickup and dropoff zones.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ZONES.map((z) => (
            <div key={z.code} className="rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-3">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="grid place-items-center w-6 h-6 shrink-0 rounded-full bg-primary text-white text-xs font-bold">{z.code}</span>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{z.title}</p>
              </div>
              <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">{z.areas}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function MetterPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <MetterContent />
    </Suspense>
  );
}
