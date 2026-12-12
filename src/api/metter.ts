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
  title: string;
  area: string;
  distance_km: number | null;
  delivery_fee: number | null;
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
