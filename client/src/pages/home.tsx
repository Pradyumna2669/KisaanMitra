import { useEffect } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Landmark,
  Calculator,
  Leaf,
  Microscope,
  CloudSun,
  Users,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

export default function Home() {
  const { t } = useTranslation();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: profile } = useQuery({
    queryKey: ["/api/profile"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: weatherData } = useQuery({
    queryKey: ["/api/weather"],
    retry: false,
    enabled: isAuthenticated && (profile as any)?.state,
  });

  const { data: marketPrices } = useQuery({
    queryKey: ["/api/market-prices"],
    retry: false,
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-muted-foreground">{t("common.loading")}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  const quickActions = [
    {
      icon: Landmark,
      title: t("nav.schemes"),
      description: "Find government schemes for your farm",
      href: "/schemes",
      color: "bg-primary/10 text-primary",
    },
    {
      icon: Calculator,
      title: t("nav.calculator"),
      description: "Calculate crop profitability",
      href: "/calculator",
      color: "bg-secondary/10 text-secondary",
    },
    {
      icon: Leaf,
      title: t("nav.crop_suggestions"),
      description: "Get AI-powered crop recommendations",
      href: "/crop-suggestions",
      color: "bg-accent/10 text-accent",
    },
    {
      icon: Microscope,
      title: t("nav.disease_detection"),
      description: "Detect plant diseases from photos",
      href: "/disease-detection",
      color: "bg-destructive/10 text-destructive",
    },
    {
      icon: CloudSun,
      title: t("nav.weather_market"),
      description: "Check weather and market prices",
      href: "/weather-market",
      color: "bg-blue-500/10 text-blue-500",
    },
    {
      icon: Users,
      title: t("nav.community"),
      description: "Connect with other farmers",
      href: "/community",
      color: "bg-purple-500/10 text-purple-500",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="welcome-message">
            Welcome back, {(user as any)?.firstName || (user as any)?.email || "Farmer"}!
          </h1>
          <p className="text-muted-foreground">
            Your smart farming dashboard is ready to help you make informed decisions.
          </p>
        </div>

        {/* Profile Completion Alert */}
        {!profile && (
          <Card className="mb-8 border-accent bg-accent/5">
            <CardContent className="p-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-2">
                    Complete Your Profile
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Create your farmer profile to get personalized recommendations, 
                    government scheme suggestions, and tailored insights.
                  </p>
                  <Button asChild>
                    <Link href="/profile" data-testid="button-complete-profile">
                      Complete Profile
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-semibold text-foreground mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {quickActions.map((action, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <Link href={action.href} className="block">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${action.color}`}>
                        <action.icon className="w-6 h-6" />
                      </div>
                      <h3 className="font-semibold text-foreground mb-2">
                        {action.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {action.description}
                      </p>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Dashboard Info */}
          <div className="space-y-6">
            {/* Weather Widget */}
            {weatherData && weatherData as any && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CloudSun className="w-5 h-5 mr-2" />
                    Today's Weather
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="text-3xl font-bold text-foreground">
                        {(weatherData as any).temperature}°C
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {(weatherData as any).condition}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Humidity: {(weatherData as any).humidity}%
                      </div>
                    </div>
                    <div className="text-right">
                      <CloudSun className="w-12 h-12 text-blue-500 mb-2" />
                      <div className="text-sm text-muted-foreground">
                        Rain: {(weatherData as any).rainProbability}%
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Market Prices */}
            {marketPrices && (marketPrices as any)?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Market Prices
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(marketPrices as any).slice(0, 3).map((price: any, index: number) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-border last:border-b-0">
                        <span className="text-foreground">{price.crop}</span>
                        <div className="text-right">
                          <span className="font-semibold text-foreground">
                            ₹{price.pricePerQuintal}
                          </span>
                          <div className="text-xs text-muted-foreground">
                            per quintal
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" className="w-full mt-4" asChild>
                    <Link href="/weather-market">View All Prices</Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Profile Summary */}
            {profile && (
              <Card>
                <CardHeader>
                  <CardTitle>Your Farm Profile</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">State:</span>
                      <span className="text-foreground capitalize">
                        {(profile as any).state.replace('-', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Land Size:</span>
                      <span className="text-foreground capitalize">{(profile as any).landSize}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Main Crops:</span>
                      <span className="text-foreground">{(profile as any).crops.length}</span>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full mt-4" asChild>
                    <Link href="/profile">Update Profile</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
