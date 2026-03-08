import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Landing } from "@/pages/Landing";
import { Auth } from "@/pages/Auth";
import { Feedback } from "@/pages/public/Feedback";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { OwnerDashboard } from "@/pages/owner/Dashboard";
import { OwnerSurveys } from "@/pages/owner/Surveys";
import { OwnerResponses } from "@/pages/owner/Responses";
import { OwnerSettings } from "@/pages/owner/Settings";
import { AdminDashboard } from "@/pages/admin/Dashboard";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Landing} />
      <Route path="/login" component={Auth} />
      <Route path="/register" component={Auth} />
      <Route path="/feedback/:businessId" component={Feedback} />

      {/* Owner Protected Routes */}
      <Route path="/owner">
        <ProtectedRoute requireRole="owner">
          <OwnerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/owner/surveys">
        <ProtectedRoute requireRole="owner">
          <OwnerSurveys />
        </ProtectedRoute>
      </Route>
      <Route path="/owner/responses">
        <ProtectedRoute requireRole="owner">
          <OwnerResponses />
        </ProtectedRoute>
      </Route>
      <Route path="/owner/settings">
        <ProtectedRoute requireRole="owner">
          <OwnerSettings />
        </ProtectedRoute>
      </Route>

      {/* Admin Protected Routes */}
      <Route path="/admin">
        <ProtectedRoute requireRole="admin">
          <AdminDashboard />
        </ProtectedRoute>
      </Route>

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
