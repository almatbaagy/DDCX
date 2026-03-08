import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useBusiness } from "@/hooks/use-businesses";
import { useSurveys } from "@/hooks/use-surveys";
import { useSubmitResponse } from "@/hooks/use-responses";
import { Star, MessageSquare, Send, CheckCircle2, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function Feedback() {
  const { businessId } = useParams();
  const id = Number(businessId);
  
  const { data: business, isLoading: loadingBusiness } = useBusiness(id);
  const { data: surveys, isLoading: loadingSurveys } = useSurveys(id);
  const { mutateAsync: submitResponse, isPending } = useSubmitResponse();

  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [feedbackText, setFeedbackText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [resultSentiment, setResultSentiment] = useState<"Positive" | "Negative" | "Neutral" | null>(null);

  const activeSurvey = surveys?.[0];

  useEffect(() => {
    if (activeSurvey?.categories) {
      const initial: Record<string, number> = {};
      Object.keys(activeSurvey.categories).forEach(cat => {
        if (activeSurvey.categories[cat]) {
          initial[cat] = 0;
        }
      });
      if (Object.keys(initial).length === 0) initial["Overall"] = 0;
      setRatings(initial);
    } else {
      setRatings({ "Overall": 0 });
    }
  }, [activeSurvey]);

  if (loadingBusiness || loadingSurveys) {
    return <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="animate-pulse flex flex-col items-center">
        <div className="w-16 h-16 bg-primary/20 rounded-full mb-4"></div>
        <div className="h-4 w-32 bg-muted rounded"></div>
      </div>
    </div>;
  }

  if (!business || !activeSurvey) {
    return <div className="min-h-screen flex items-center justify-center p-6 text-center">
      <div className="max-w-md bg-card p-8 rounded-3xl border shadow-xl">
        <h2 className="text-2xl font-display font-bold mb-2">Survey Unavailable</h2>
        <p className="text-muted-foreground">This survey is not currently active.</p>
      </div>
    </div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validate all rated
    if (Object.values(ratings).some(r => r === 0)) {
      alert("Please provide a rating for all categories");
      return;
    }

    try {
      const res = await submitResponse({
        businessId: id,
        ratings,
        feedback: feedbackText
      });
      setResultSentiment(res.sentiment as any);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      alert("Failed to submit feedback. Please try again.");
    }
  };

  const renderStars = (category: string) => {
    return (
      <div className="flex items-center justify-between gap-2" dir="ltr">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRatings(prev => ({ ...prev, [category]: star }))}
            className="p-1 sm:p-2 transition-transform hover:scale-110 active:scale-95"
          >
            <Star 
              className={`w-10 h-10 sm:w-12 sm:h-12 ${
                (ratings[category] || 0) >= star 
                  ? "fill-primary text-primary" 
                  : "fill-muted text-muted-foreground/30"
              } transition-colors duration-200`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (submitted) {
    const isPositive = resultSentiment === "Positive";
    const googleUrl = (activeSurvey.successAction as any)?.url || `https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID`;
    const whatsappLink = business.whatsappNumber 
      ? `https://wa.me/${business.whatsappNumber.replace(/[^0-9]/g, '')}?text=I%20have%20some%20feedback%20regarding%20my%20recent%20visit.`
      : null;

    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4 sm:p-6" dir="auto">
        <div className="max-w-lg w-full bg-card rounded-3xl p-8 text-center shadow-2xl border border-border">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-display font-bold text-foreground mb-4">Thank You!</h2>
          
          {isPositive ? (
            <>
              <p className="text-lg text-muted-foreground mb-8">We're so glad you had a great experience! We would really appreciate it if you could share your thoughts on Google.</p>
              <Button asChild size="lg" className="w-full h-14 text-lg rounded-xl shadow-lg hover:shadow-xl">
                <a href={googleUrl} target="_blank" rel="noreferrer">Review us on Google</a>
              </Button>
            </>
          ) : (
            <>
              <p className="text-lg text-muted-foreground mb-8">We're sorry your experience wasn't perfect. We'd love to make it right. Please reach out to our manager directly.</p>
              {whatsappLink && (
                <Button asChild size="lg" className="w-full h-14 text-lg rounded-xl bg-[#25D366] hover:bg-[#1DA851] text-white shadow-lg shadow-green-500/20 hover:shadow-xl">
                  <a href={whatsappLink} target="_blank" rel="noreferrer">Speak to Manager (WhatsApp)</a>
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center py-8 px-4 sm:px-6" dir="auto">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-card rounded-2xl shadow-lg border flex items-center justify-center mx-auto mb-6">
            <Store className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">{business.name}</h1>
          <p className="text-muted-foreground mt-2">We value your feedback to serve you better.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8 bg-card p-6 sm:p-8 rounded-3xl shadow-xl border border-border/50">
          {Object.keys(ratings).map((category) => (
            <div key={category} className="space-y-4">
              <label className="text-lg font-medium text-foreground block text-center capitalize">
                How was the {category}?
              </label>
              <div className="bg-muted/30 p-4 rounded-2xl">
                {renderStars(category)}
              </div>
            </div>
          ))}

          <div className="space-y-4 pt-4 border-t border-border">
            <label className="text-lg font-medium text-foreground flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-muted-foreground" />
              Additional Comments (Optional)
            </label>
            <Textarea 
              placeholder="Tell us what you loved or what we can improve..."
              className="min-h-[120px] rounded-2xl resize-none text-base p-4"
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
            />
          </div>

          <Button 
            type="submit" 
            size="lg" 
            className="w-full h-14 text-lg rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
            disabled={isPending}
          >
            {isPending ? "Submitting..." : "Submit Feedback"}
            {!isPending && <Send className="w-5 h-5 ml-2" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
