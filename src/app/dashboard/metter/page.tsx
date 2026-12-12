"use client";

import { useState } from "react";
import Link from "next/link";
import { Calculator, MapPin, Navigation, Package } from "lucide-react";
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

export default function MetterPage() {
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
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <DocumentTitle title="Metter" />

      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Calculator className="h-5 w-5" /></span>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Metter</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Calculate a bike-courier delivery fee by pickup and dropoff.</p>
        </div>
      </div>

      <div className="card p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Pickup location</label>
            <AddressAutocomplete
              id="metter_pickup"
              value={pickup}
              onChange={setPickup}
              placeholder="e.g. Ikeja, Ogba, Lekki Phase 1"
              className="input"
            />
          </div>
          <div>
            <label className="label">Dropoff location</label>
            <AddressAutocomplete
              id="metter_dropoff"
              value={dropoff}
              onChange={setDropoff}
              placeholder="e.g. Lekki Phase 1, Surulere, Victoria Island"
              className="input"
            />
          </div>
        </div>
        <button onClick={run} disabled={calculate.isPending} className="btn-primary mt-4">
          {calculate.isPending ? <><LoadingSpinner size={16} fullScreen={false} /> Checking price…</> : <><Calculator className="h-4 w-4" /> Calculate</>}
        </button>
      </div>

      {result && (
        <div className="card overflow-hidden">
          <div className="border-b border-gray-100 p-6 dark:border-gray-700">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Metter reading</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Zone-based delivery fee for this route.</p>
          </div>
          <div className="space-y-4 p-6">
            <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500">Pickup</p>
                  <p className="break-words text-sm font-medium text-gray-900 dark:text-white">{result.pickup.formatted_address}</p>
                  <p className="text-xs text-primary">{result.pickup.zone}</p>
                </div>
              </div>
              <div className="my-3 ml-2 h-5 border-l-2 border-dashed border-gray-300 dark:border-gray-600" />
              <div className="flex items-start gap-3">
                <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500">Dropoff</p>
                  <p className="break-words text-sm font-medium text-gray-900 dark:text-white">{result.delivery.formatted_address}</p>
                  <p className="text-xs text-primary">{result.delivery.zone}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <p className="text-xs font-medium text-gray-500">Distance</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{result.distance_km}<span className="ml-1 text-base">km</span></p>
              </div>
              <div className="rounded-lg bg-primary p-4 text-white">
                <p className="text-xs font-medium text-white/80">Delivery fee</p>
                <p className="text-2xl font-bold">{formatNaira(result.delivery_fee)}</p>
                {result.batch_discount ? <p className="text-xs text-white/80">incl. {result.batch_discount.percent}% batch discount</p> : null}
              </div>
            </div>

            <Link
              href={`/dashboard/orders/new?pickup=${encodeURIComponent(result.pickup.formatted_address)}&dropoff=${encodeURIComponent(result.delivery.formatted_address)}`}
              className="btn-primary w-full"
            >
              <Package className="h-4 w-4" /> Create order with these addresses
            </Link>
          </div>
        </div>
      )}

      <div className="card p-6">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Delivery zones</h3>
        <p className="mb-4 text-xs text-gray-500 dark:text-gray-400">Lagos is split into 12 zones. The fee is based on the pickup and dropoff zones.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ZONES.map((z) => (
            <div key={z.code} className="rounded-lg border border-gray-100 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-800/50">
              <div className="mb-1.5 flex items-center gap-2">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-white">{z.code}</span>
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
