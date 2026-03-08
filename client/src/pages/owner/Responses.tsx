import { AppLayout } from "@/components/layout/AppLayout";
import { useBusinesses } from "@/hooks/use-businesses";
import { useResponses } from "@/hooks/use-responses";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MessageSquare } from "lucide-react";
import { format, parseISO } from "date-fns";

export function OwnerResponses() {
  const { data: businesses } = useBusinesses();
  const business = businesses?.[0];
  
  const { data: responses, isLoading } = useResponses(business?.id);

  const getSentimentColor = (sentiment: string) => {
    switch(sentiment) {
      case "Positive": return "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400";
      case "Negative": return "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400";
      default: return "bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  if (isLoading) return <AppLayout title="Responses"><div className="animate-pulse space-y-4"><div className="h-32 bg-card rounded-2xl"/><div className="h-32 bg-card rounded-2xl"/></div></AppLayout>;

  return (
    <AppLayout title="Feedback Feed">
      <div className="space-y-6">
        {(!responses || responses.length === 0) ? (
          <Card className="text-center p-12 rounded-3xl">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <CardTitle className="text-xl mb-2">No Responses Yet</CardTitle>
            <p className="text-muted-foreground">Share your survey link or QR code to start collecting feedback.</p>
          </Card>
        ) : (
          responses.map((response) => {
            const ratingsObj = response.ratings as Record<string, number>;
            const average = Object.values(ratingsObj).reduce((a,b)=>a+b,0) / Object.values(ratingsObj).length;
            
            return (
              <Card key={response.id} className="rounded-3xl shadow-sm border hover-elevate overflow-hidden transition-all">
                <CardHeader className="bg-muted/30 pb-4 border-b">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <Badge className={`${getSentimentColor(response.sentiment)} px-3 py-1 text-xs font-semibold rounded-full border`}>
                          {response.sentiment}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {format(parseISO(response.submittedAt), "MMM d, yyyy 'at' h:mm a")}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-5 h-5 ${i < Math.round(average) ? 'fill-amber-400 text-amber-400' : 'fill-muted text-muted-foreground/30'}`} />
                        ))}
                        <span className="ml-2 font-medium">{average.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                    {Object.entries(ratingsObj).map(([cat, rating]) => (
                      <div key={cat}>
                        <p className="text-xs text-muted-foreground capitalize mb-1">{cat}</p>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className={`h-1.5 w-full rounded-full ${i < rating ? 'bg-primary' : 'bg-muted'}`} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  {response.feedback && (
                    <div className="bg-muted/50 p-4 rounded-2xl relative">
                      <MessageSquare className="w-4 h-4 absolute top-4 left-4 text-muted-foreground" />
                      <p className="pl-6 text-foreground leading-relaxed">{response.feedback}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </AppLayout>
  );
}
