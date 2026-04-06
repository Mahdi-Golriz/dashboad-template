import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

interface HealthData {
  status: string;
  timestamp: string;
}

export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: () => apiFetch<HealthData>("/health"),
  });
}