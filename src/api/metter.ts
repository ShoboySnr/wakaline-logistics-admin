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
