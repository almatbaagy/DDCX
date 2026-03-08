import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useBusinesses } from "@/hooks/use-businesses";
import { useSurveys, useCreateSurvey, useUpdateSurvey } from "@/hooks/use-surveys";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Save, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function OwnerSurveys() {
  const { data: businesses } = useBusinesses();
  const business = businesses?.[0];
  
  const { data: surveys, isLoading } = useSurveys(business?.id);
  const { mutateAsync: createSurvey } = useCreateSurvey();
  const { mutateAsync: updateSurvey } = useUpdateSurvey();
  const { toast } = useToast();

  const [isSaving, setIsSaving] = useState(false);

  // Local state for active survey edit
  const activeSurvey = surveys?.[0];
  const [categories, setCategories] = useState({
    food: activeSurvey?.categories?.food ?? true,
    service: activeSurvey?.categories?.service ?? true,
    cleanliness: activeSurvey?.categories?.cleanliness ?? true,
    value: activeSurvey?.categories?.value ?? true,
    atmosphere: activeSurvey?.categories?.atmosphere ?? false,
  });
  const [googleUrl, setGoogleUrl] = useState((activeSurvey?.successAction as any)?.url || "");

  const handleSave = async () => {
    if (!business) return;
    setIsSaving(true);
    try {
      const payload = {
        categories,
        successAction: { type: "google", url: googleUrl }
      };

      if (activeSurvey) {
        await updateSurvey({ id: activeSurvey.id, businessId: business.id, ...payload });
      } else {
        await createSurvey({ businessId: business.id, ...payload });
      }
      toast({ title: "Survey updated successfully" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <AppLayout title="Surveys"><div className="animate-pulse h-96 bg-card rounded-2xl" /></AppLayout>;

  return (
    <AppLayout title="Survey Builder">
      <div className="grid gap-8 max-w-4xl">
        <Card className="rounded-3xl shadow-sm border">
          <CardHeader>
            <CardTitle className="font-display text-2xl">Rating Categories</CardTitle>
            <CardDescription>Select which aspects of your business you want customers to rate.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {Object.entries(categories).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/20">
                <div className="space-y-1">
                  <Label className="text-base font-semibold capitalize">{key}</Label>
                  <p className="text-sm text-muted-foreground">Ask customers to rate the {key} out of 5 stars.</p>
                </div>
                <Switch 
                  checked={value}
                  onCheckedChange={(checked) => setCategories(prev => ({ ...prev, [key]: checked }))}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-3xl shadow-sm border">
          <CardHeader>
            <CardTitle className="font-display text-2xl">Success Action</CardTitle>
            <CardDescription>What happens when a customer leaves a positive review (4 or 5 stars).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Google Review URL</Label>
              <Input 
                placeholder="https://search.google.com/local/writereview?placeid=..." 
                value={googleUrl}
                onChange={(e) => setGoogleUrl(e.target.value)}
                className="h-12 rounded-xl"
              />
              <p className="text-sm text-muted-foreground mt-2">
                Positive reviewers will be prompted to leave a review on your Google Business page.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isSaving || !business} className="h-12 px-8 rounded-xl text-base shadow-lg hover:shadow-xl transition-all">
            <Save className="w-5 h-5 mr-2" />
            {isSaving ? "Saving..." : "Save Survey Settings"}
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
