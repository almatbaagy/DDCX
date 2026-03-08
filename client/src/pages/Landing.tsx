import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Star, BarChart3, MessageCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";

export function Landing() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user) {
      setLocation(user.role === 'admin' ? '/admin' : '/owner');
    }
  }, [user, setLocation]);

  if (isLoading) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="container mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-display font-bold text-xl leading-none">I</span>
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">InsightTable</span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Login
          </Link>
          <Button asChild className="rounded-full shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all">
            <Link href="/register">Get Started</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 lg:px-8 mt-12 mb-24">
        <div className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium bg-primary/10 text-primary mb-8 border border-primary/20">
          <Star className="w-4 h-4 mr-2" />
          The #1 Feedback Platform for F&B
        </div>
        <h1 className="max-w-4xl font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-foreground text-balance">
          Turn guest feedback into your <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-500">superpower.</span>
        </h1>
        <p className="max-w-2xl mt-6 text-lg sm:text-xl text-muted-foreground text-balance leading-relaxed">
          Capture real-time insights, prevent negative public reviews, and drive operational excellence with beautiful, frictionless digital surveys for your restaurant or cafe.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Button size="lg" className="rounded-full px-8 h-14 text-base shadow-xl shadow-primary/25 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300" asChild>
            <Link href="/register">Start Free Trial <ArrowRight className="ml-2 w-5 h-5" /></Link>
          </Button>
        </div>

        <div className="mt-24 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-5xl w-full">
          <FeatureCard 
            icon={<MessageCircle className="w-8 h-8 text-primary" />}
            title="Instant Feedback"
            description="Customers scan a QR code at the table and leave feedback in seconds without an app."
          />
          <FeatureCard 
            icon={<BarChart3 className="w-8 h-8 text-primary" />}
            title="Actionable Analytics"
            description="Track sentiment across food, service, and atmosphere to make informed decisions."
          />
          <FeatureCard 
            icon={<Star className="w-8 h-8 text-primary" />}
            title="Review Management"
            description="Direct happy customers to Google Reviews while capturing negative feedback privately."
          />
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-card p-8 rounded-3xl border border-border shadow-lg shadow-black/5 hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-display font-bold text-foreground mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}
