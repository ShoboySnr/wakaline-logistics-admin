import { useMutation } from "@tanstack/react-query";
import { request } from "../helpers/request";
import { ApiResponse } from "../types";

export interface MetterResult {
  pickup: { address: string; formatted_address: string; zone: string };
  delivery: { address: string; formatted_address: string; zone: string };
  distance_km: number;
  delivery_fee: number;
  currency?: string;
  batch_discount?: { percent: number } | null;
}

export interface MetterInput {
  pickup_address: string;
  dropoff_address: string;
}

export const useCalculateMetter = () =>
  useMutation({
    mutationFn: (body: MetterInput) =>
      request<ApiResponse<MetterResult>>("/metter/calculate", { method: "POST", body }).then((res) => res.data),
  });

export interface ZoneFee {
  code: string;
  zone: string;
  title: string;
  area: string;
  areas: string;
  distance_km: number | null;
  calculated_fee: number | null;
  saved_price: number | null;
  price: number | null;
  available: boolean;
}

export interface ZoningResult {
  pickup: { address: string; formatted_address: string; zone: string | null };
  currency: string;
  zones: ZoneFee[];
}

export const useZoningPrice = () =>
  useMutation({
    mutationFn: (body: { pickup_address: string }) =>
      request<ApiResponse<ZoningResult>>("/metter/zoning", { method: "POST", body }).then((res) => res.data),
  });

export const useSaveZoningPrices = () =>
  useMutation({
    mutationFn: (body: { pickup_zone: string; prices: { delivery_zone: string; price: number | null }[] }) =>
      request<{ success: boolean; message?: string; saved: number }>("/metter/zoning/save", { method: "POST", body }),
  });
