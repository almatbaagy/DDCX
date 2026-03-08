import { AppLayout } from "@/components/layout/AppLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldAlert, CheckCircle, Ban } from "lucide-react";
import { format, parseISO } from "date-fns";

type Business = z.infer<typeof api.businesses.list.responses[200]>[0];

export function AdminDashboard() {
  const queryClient = useQueryClient();

  const { data: businesses, isLoading } = useQuery({
    queryKey: [api.businesses.list.path],
    queryFn: async () => {
      const res = await fetch(api.businesses.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch businesses");
      return api.businesses.list.responses[200].parse(await res.json());
    },
  });

  const toggleSuspension = useMutation({
    mutationFn: async ({ id, suspended }: { id: number, suspended: boolean }) => {
      const url = buildUrl(api.businesses.update.path, { id });
      const res = await fetch(url, {
        method: api.businesses.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suspended }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.businesses.list.path] });
    }
  });

  return (
    <AppLayout title="Admin Control Panel">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="rounded-3xl border shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6 text-primary" />
              </div>
            </div>
            <h3 className="text-muted-foreground font-medium mb-1">Total Businesses</h3>
            <p className="text-4xl font-display font-bold text-foreground">{businesses?.length || 0}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-3xl border shadow-sm overflow-hidden">
        <CardHeader className="bg-muted/30 border-b">
          <CardTitle className="font-display">Platform Businesses</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="py-4 pl-6">Name</TableHead>
                <TableHead>WhatsApp</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : businesses?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No businesses registered yet.</TableCell>
                </TableRow>
              ) : (
                businesses?.map((biz) => (
                  <TableRow key={biz.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="py-4 pl-6 font-medium">{biz.name}</TableCell>
                    <TableCell className="text-muted-foreground">{biz.whatsappNumber || "N/A"}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {biz.createdAt ? format(parseISO(biz.createdAt), "MMM d, yyyy") : "Unknown"}
                    </TableCell>
                    <TableCell>
                      {biz.suspended ? (
                        <Badge variant="destructive" className="rounded-full">Suspended</Badge>
                      ) : (
                        <Badge className="bg-green-100 text-green-800 border-green-200 hover:bg-green-100 rounded-full dark:bg-green-900/30 dark:text-green-400">Active</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button 
                        variant={biz.suspended ? "default" : "destructive"}
                        size="sm"
                        className="rounded-xl"
                        onClick={() => toggleSuspension.mutate({ id: biz.id, suspended: !biz.suspended })}
                        disabled={toggleSuspension.isPending}
                      >
                        {biz.suspended ? <CheckCircle className="w-4 h-4 mr-2" /> : <Ban className="w-4 h-4 mr-2" />}
                        {biz.suspended ? "Activate" : "Suspend"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
