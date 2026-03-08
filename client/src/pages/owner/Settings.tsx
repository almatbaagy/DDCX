import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useBusinesses, useCreateBusiness, useUpdateBusiness } from "@/hooks/use-businesses";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save, QrCode, Store, ExternalLink } from "lucide-react";
import QRCode from "react-qr-code";
import { useToast } from "@/hooks/use-toast";

export function OwnerSettings() {
  const { data: businesses, isLoading } = useBusinesses();
  const business = businesses?.[0];
  
  const { mutateAsync: createBiz } = useCreateBusiness();
  const { mutateAsync: updateBiz } = useUpdateBusiness();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [threshold, setThreshold] = useState("3");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (business) {
      setName(business.name);
      setWhatsapp(business.whatsappNumber || "");
      setThreshold(String(business.alertThreshold));
    }
  }, [business]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (business) {
        await updateBiz({
          id: business.id,
          name,
          whatsappNumber: whatsapp,
          alertThreshold: parseInt(threshold),
        });
        toast({ title: "Settings updated" });
      } else {
        await createBiz({
          name,
          whatsappNumber: whatsapp,
          alertThreshold: parseInt(threshold),
          suspended: false,
          qrCodeUrl: ""
        });
        toast({ title: "Business created" });
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const surveyUrl = business ? `${window.location.origin}/feedback/${business.id}` : "";

  if (isLoading) return <AppLayout title="Settings"><div className="animate-pulse h-96 bg-card rounded-2xl" /></AppLayout>;

  return (
    <AppLayout title="Business Settings">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-8">
          <Card className="rounded-3xl shadow-sm border">
            <CardHeader>
              <CardTitle className="font-display text-2xl flex items-center"><Store className="w-6 h-6 mr-2 text-primary" /> Profile Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Business Name</Label>
                  <Input 
                    id="name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    required 
                    className="h-12 rounded-xl"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">Manager WhatsApp Number (incl. country code)</Label>
                  <Input 
                    id="whatsapp" 
                    placeholder="e.g. +201012345678"
                    value={whatsapp} 
                    onChange={(e) => setWhatsapp(e.target.value)} 
                    className="h-12 rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground">Used to redirect unhappy customers to resolve issues privately.</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="threshold">Alert Threshold (Stars)</Label>
                  <Input 
                    id="threshold" 
                    type="number" 
                    min="1" 
                    max="5"
                    value={threshold} 
                    onChange={(e) => setThreshold(e.target.value)} 
                    className="h-12 rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground">Ratings below this threshold are marked as Negative.</p>
                </div>

                <Button type="submit" disabled={isSaving} className="w-full sm:w-auto h-12 px-8 rounded-xl shadow-lg">
                  <Save className="w-5 h-5 mr-2" />
                  {isSaving ? "Saving..." : "Save Settings"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* QR Code Panel */}
        <div className="lg:col-span-1">
          <Card className="rounded-3xl shadow-sm border overflow-hidden">
            <div className="bg-primary/5 p-6 text-center border-b">
              <QrCode className="w-12 h-12 text-primary mx-auto mb-4" />
              <CardTitle className="font-display">Survey QR Code</CardTitle>
              <CardDescription className="mt-2">Print and place on tables</CardDescription>
            </div>
            <CardContent className="p-8 flex flex-col items-center">
              {business ? (
                <>
                  <div className="bg-white p-4 rounded-xl shadow-inner border">
                    <QRCode value={surveyUrl} size={200} level="H" />
                  </div>
                  <div className="w-full mt-6 space-y-3">
                    <Input readOnly value={surveyUrl} className="text-center h-10 rounded-lg text-sm bg-muted/50" />
                    <Button variant="outline" className="w-full rounded-lg" asChild>
                      <a href={surveyUrl} target="_blank" rel="noreferrer">
                        <ExternalLink className="w-4 h-4 mr-2" /> Open Link
                      </a>
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  Save your business profile first to generate a QR code.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </AppLayout>
  );
}
