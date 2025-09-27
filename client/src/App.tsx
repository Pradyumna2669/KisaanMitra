import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import GovernmentSchemes from "@/pages/government-schemes";
import CropCalculator from "@/pages/crop-calculator";
import CropSuggestions from "@/pages/crop-suggestions";
import DiseaseDetection from "@/pages/disease-detection";
import WeatherMarket from "@/pages/weather-market";
import Community from "@/pages/community";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/schemes" component={GovernmentSchemes} />
          <Route path="/calculator" component={CropCalculator} />
          <Route path="/crop-suggestions" component={CropSuggestions} />
          <Route path="/disease-detection" component={DiseaseDetection} />
          <Route path="/weather-market" component={WeatherMarket} />
          <Route path="/community" component={Community} />
          <Route path="/profile" component={Profile} />
        </>
      )}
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
