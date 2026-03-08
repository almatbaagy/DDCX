import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useAnalytics(businessId: number | undefined) {
  return useQuery({
    queryKey: [api.analytics.getStats.path, businessId],
    queryFn: async () => {
      if (!businessId) return null;
      const url = buildUrl(api.analytics.getStats.path, { businessId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return api.analytics.getStats.responses[200].parse(await res.json());
    },
    enabled: !!businessId,
  });
}
