import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

type SubmitResponseInput = z.infer<typeof api.responses.submit.input>;

export function useResponses(businessId: number | undefined) {
  return useQuery({
    queryKey: [api.responses.listByBusiness.path, businessId],
    queryFn: async () => {
      if (!businessId) return [];
      const url = buildUrl(api.responses.listByBusiness.path, { businessId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch responses");
      return api.responses.listByBusiness.responses[200].parse(await res.json());
    },
    enabled: !!businessId,
  });
}

export function useSubmitResponse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ businessId, ...data }: { businessId: number } & SubmitResponseInput) => {
      const validated = api.responses.submit.input.parse(data);
      const url = buildUrl(api.responses.submit.path, { businessId });
      const res = await fetch(url, {
        method: api.responses.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include", // For anonymous it might be optional, but kept for consistency
      });
      
      if (!res.ok) throw new Error("Failed to submit response");
      return api.responses.submit.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      // Invalidate if the owner is looking at responses
      queryClient.invalidateQueries({ queryKey: [api.responses.listByBusiness.path, variables.businessId] });
      queryClient.invalidateQueries({ queryKey: [api.analytics.getStats.path, variables.businessId] });
    },
  });
}
