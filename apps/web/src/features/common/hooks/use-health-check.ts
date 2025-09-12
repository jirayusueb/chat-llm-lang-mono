import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/client";

// Health check hook
export function useHealthCheck() {
  return useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const response = await client.health.get();
      if (response.data) {
        return response.data;
      }
      throw new Error("Failed to fetch health data");
    },
    refetchInterval: 30_000, // Refetch every 30 seconds
    refetchIntervalInBackground: true,
  });
}
