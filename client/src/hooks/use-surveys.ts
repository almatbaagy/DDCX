import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

type CreateSurveyInput = z.infer<typeof api.surveys.create.input>;
type UpdateSurveyInput = z.infer<typeof api.surveys.update.input>;

export function useSurveys(businessId: number | undefined) {
  return useQuery({
    queryKey: [api.surveys.listByBusiness.path, businessId],
    queryFn: async () => {
      if (!businessId) return [];
      const url = buildUrl(api.surveys.listByBusiness.path, { businessId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch surveys");
      return api.surveys.listByBusiness.responses[200].parse(await res.json());
    },
    enabled: !!businessId,
  });
}

export function useCreateSurvey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ businessId, ...data }: { businessId: number } & CreateSurveyInput) => {
      const validated = api.surveys.create.input.parse(data);
      const url = buildUrl(api.surveys.create.path, { businessId });
      const res = await fetch(url, {
        method: api.surveys.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to create survey");
      return api.surveys.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.surveys.listByBusiness.path, variables.businessId] });
    },
  });
}

export function useUpdateSurvey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, businessId, ...data }: { id: number, businessId: number } & UpdateSurveyInput) => {
      const validated = api.surveys.update.input.parse(data);
      const url = buildUrl(api.surveys.update.path, { id });
      const res = await fetch(url, {
        method: api.surveys.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update survey");
      return api.surveys.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.surveys.listByBusiness.path, variables.businessId] });
    },
  });
}
