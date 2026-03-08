import { AppLayout } from "@/components/layout/AppLayout";
import { useBusinesses } from "@/hooks/use-businesses";
import { useAnalytics } from "@/hooks/use-analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Users, TrendingUp, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, parseISO } from "date-fns";

export function OwnerDashboard() {
  const { data: businesses, isLoading: loadingBiz } = useBusinesses();
  const business = businesses?.[0];
  
  const { data: stats, isLoading: loadingStats } = useAnalytics(business?.id);

  if (loadingBiz || loadingStats) {
    return (
      <AppLayout title="Dashboard">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-card animate-pulse rounded-2xl border" />)}
        </div>
        <div className="h-96 bg-card animate-pulse rounded-2xl border" />
      </AppLayout>
    );
  }

  if (!business) {
    return (
      <AppLayout title="Dashboard">
        <Card className="text-center p-12 rounded-3xl">
          <CardTitle className="text-2xl mb-2">No Business Found</CardTitle>
          <p className="text-muted-foreground">Please configure your business in the settings tab to start collecting feedback.</p>
        </Card>
      </AppLayout>
    );
  }

  const chartData = stats?.recentResponses.map(r => ({
    date: format(parseISO(r.submittedAt), 'MMM dd'),
    rating: Object.values(r.ratings as Record<string, number>).reduce((a,b)=>a+b,0) / Object.values(r.ratings as Record<string, number>).length
  })).reverse() || [];

  return (
    <AppLayout title="Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
          title="Total Reviews" 
          value={stats?.totalReviews || 0} 
          icon={<Users className="w-6 h-6 text-blue-500" />}
          trend="+12% this week"
        />
        <StatCard 
          title="Average Rating" 
          value={(stats?.averageRating || 0).toFixed(1)} 
          icon={<Star className="w-6 h-6 text-amber-500" />}
          trend="Overall Score"
        />
        <StatCard 
          title="Critical Alerts" 
          value={stats?.recentResponses.filter(r => r.sentiment === 'Negative').length || 0} 
          icon={<AlertTriangle className="w-6 h-6 text-destructive" />}
          trend="Requires attention"
        />
      </div>

      <Card className="rounded-3xl border shadow-sm">
        <CardHeader>
          <CardTitle className="font-display">Recent Rating Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[350px] w-full mt-4">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 5]} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rating" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={4}
                    dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                No enough data to display chart.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string | number, icon: React.ReactNode, trend: string }) {
  return (
    <Card className="rounded-3xl border shadow-sm hover-elevate transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center">
            {icon}
          </div>
          <span className="text-sm font-medium text-muted-foreground">{trend}</span>
        </div>
        <h3 className="text-muted-foreground font-medium mb-1">{title}</h3>
        <p className="text-4xl font-display font-bold text-foreground">{value}</p>
      </CardContent>
    </Card>
  );
}
