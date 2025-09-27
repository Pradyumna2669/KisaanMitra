import { useEffect } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { 
  CloudSun, 
  TrendingUp, 
  TrendingDown, 
  Droplets, 
  Thermometer,
  Wind,
  Calendar,
  IndianRupee
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function WeatherMarket() {
  const { t } = useTranslation();
  const { isAuthenticated, isLoading } = useAuth();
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

  const { data: weatherData, isLoading: weatherLoading } = useQuery({
    queryKey: ["/api/weather", { location: (profile as any)?.state || "maharashtra" }],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: marketPrices, isLoading: pricesLoading } = useQuery({
    queryKey: ["/api/market-prices", { state: (profile as any)?.state }],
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
    return null;
  }

  const getWeatherIcon = (condition: string) => {
    const lowerCondition = condition.toLowerCase();
    if (lowerCondition.includes('rain')) return '🌧️';
    if (lowerCondition.includes('sunny') || lowerCondition.includes('clear')) return '☀️';
    if (lowerCondition.includes('cloud')) return '☁️';
    if (lowerCondition.includes('storm')) return '⛈️';
    return '🌤️';
  };

  const getPriceChangeColor = (change: number) => {
    if (change > 0) return "text-green-600";
    if (change < 0) return "text-red-600";
    return "text-muted-foreground";
  };

  const getPriceChangeIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="w-4 h-4" />;
    if (change < 0) return <TrendingDown className="w-4 h-4" />;
    return null;
  };

  // Mock market data with price changes for demo
  const enhancedMarketPrices = (marketPrices as any)?.map((price: any) => ({
    ...price,
    priceChange: Math.random() * 10 - 5, // Random change between -5 and +5
    changePercent: (Math.random() * 10 - 5).toFixed(1), // Random percentage change
  })) || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="page-title">
            {t("nav.weather_market")}
          </h1>
          <p className="text-muted-foreground">
            Real-time weather conditions and market prices to help you make informed farming decisions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Weather Section */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CloudSun className="w-5 h-5 mr-2" />
                  Current Weather
                </CardTitle>
              </CardHeader>
              <CardContent>
                {weatherLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : weatherData ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-3xl font-bold text-foreground">
                          {(weatherData as any).temperature}°C
                        </div>
                        <div className="text-lg text-muted-foreground">
                          {(weatherData as any).condition}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {(weatherData as any).location}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-6xl mb-2">
                          {getWeatherIcon((weatherData as any).condition)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-muted/30 rounded-lg p-3">
                        <div className="flex items-center text-sm text-muted-foreground mb-1">
                          <Droplets className="w-4 h-4 mr-1" />
                          Humidity
                        </div>
                        <div className="font-semibold">{(weatherData as any).humidity}%</div>
                      </div>
                      <div className="bg-muted/30 rounded-lg p-3">
                        <div className="flex items-center text-sm text-muted-foreground mb-1">
                          <Wind className="w-4 h-4 mr-1" />
                          Rain Chance
                        </div>
                        <div className="font-semibold">{(weatherData as any).rainProbability}%</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground">
                    Weather data not available
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Weekly Forecast */}
            {(weatherData as any)?.forecast && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    7-Day Forecast
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(weatherData as any).forecast.map((day: any, index: number) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{getWeatherIcon(day.condition)}</span>
                          <div>
                            <div className="font-medium text-foreground">{day.day}</div>
                            <div className="text-sm text-muted-foreground">{day.condition}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-foreground">{day.temp}°C</div>
                          <div className="text-sm text-muted-foreground">{day.rain}% rain</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Market Prices Section */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <IndianRupee className="w-5 h-5 mr-2" />
                  Market Prices
                  {(profile as any)?.state && (
                    <Badge variant="outline" className="ml-2">
                      {(profile as any).state.replace('-', ' ').toUpperCase()}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pricesLoading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <Skeleton key={index} className="h-16 w-full" />
                    ))}
                  </div>
                ) : enhancedMarketPrices.length > 0 ? (
                  <div className="space-y-3">
                    {enhancedMarketPrices.map((price: any, index: number) => (
                      <div key={index} className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                        <div>
                          <div className="font-medium text-foreground capitalize">
                            {price.crop}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {price.market} • {new Date(price.date).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold text-foreground">
                            ₹{parseFloat(price.pricePerQuintal).toLocaleString('en-IN')}
                          </div>
                          <div className="text-sm text-muted-foreground">per {price.unit}</div>
                          <div className={`flex items-center text-xs ${getPriceChangeColor(price.priceChange)}`}>
                            {getPriceChangeIcon(price.priceChange)}
                            <span className="ml-1">{price.changePercent}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Market price data not available</p>
                    <p className="text-sm">Check back later for updates</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Market Insights */}
            <Card>
              <CardHeader>
                <CardTitle>Market Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <div className="flex items-center text-green-700 dark:text-green-300 mb-2">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      <span className="font-medium">Price Trends</span>
                    </div>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Cotton and rice prices are showing an upward trend this week. 
                      Good time to sell if you have stored produce.
                    </p>
                  </div>

                  <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
                    <div className="flex items-center text-accent mb-2">
                      <Thermometer className="w-4 h-4 mr-2" />
                      <span className="font-medium">Weather Impact</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Expected rainfall this week may affect transportation costs. 
                      Plan your market visits accordingly.
                    </p>
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <div className="flex items-center text-blue-700 dark:text-blue-300 mb-2">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="font-medium">Best Selling Days</span>
                    </div>
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      Tuesday and Friday typically see higher prices at local mandis. 
                      Avoid Mondays when prices tend to be lower.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
