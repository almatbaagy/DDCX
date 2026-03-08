import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

type CreateBusinessInput = z.infer<typeof api.businesses.create.input>;
type UpdateBusinessInput = z.infer<typeof api.businesses.update.input>;

export function useBusinesses() {
  return useQuery({
    queryKey: [api.businesses.list.path],
    queryFn: async () => {
      const res = await fetch(api.businesses.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch businesses");
      return api.businesses.list.responses[200].parse(await res.json());
    },
  });
}

export function useBusiness(id: number | undefined) {
  return useQuery({
    queryKey: [api.businesses.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.businesses.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch business");
      return api.businesses.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateBusinessInput) => {
      const validated = api.businesses.create.input.parse(data);
      const res = await fetch(api.businesses.create.path, {
        method: api.businesses.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to create business");
      return api.businesses.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.businesses.list.path] });
    },
  });
}

export function useUpdateBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateBusinessInput) => {
      const validated = api.businesses.update.input.parse(data);
      const url = buildUrl(api.businesses.update.path, { id });
      const res = await fetch(url, {
        method: api.businesses.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update business");
      return api.businesses.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.businesses.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.businesses.get.path, variables.id] });
    },
  });
}
