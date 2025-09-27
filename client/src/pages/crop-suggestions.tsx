import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Leaf, MapPin, Mountain, Calendar, Sparkles, TrendingUp } from "lucide-react";

const suggestionSchema = z.object({
  location: z.string().min(1, "Location is required"),
  soilType: z.string().min(1, "Soil type is required"),
  season: z.string().min(1, "Season is required"),
  landSize: z.string().min(1, "Land size is required"),
});

type SuggestionFormData = z.infer<typeof suggestionSchema>;

export default function CropSuggestions() {
  const { t } = useTranslation();
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [suggestions, setSuggestions] = useState<any[]>([]);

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

  const form = useForm<SuggestionFormData>({
    resolver: zodResolver(suggestionSchema),
    defaultValues: {
      location: "",
      soilType: "",
      season: "",
      landSize: "",
    },
  });

  const suggestionsMutation = useMutation({
    mutationFn: async (data: SuggestionFormData) => {
      const response = await apiRequest("POST", "/api/crops/suggestions", data);
      return await response.json();
    },
    onSuccess: (data) => {
      setSuggestions(data.suggestions || []);
      toast({
        title: "Suggestions Generated",
        description: "AI-powered crop recommendations are ready!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to get crop suggestions. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SuggestionFormData) => {
    suggestionsMutation.mutate(data);
  };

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

  const soilTypes = [
    "Alluvial", "Black Cotton", "Red Laterite", "Sandy", "Clay", "Loamy", 
    "Saline", "Acidic", "Alkaline", "Peaty", "Mountainous"
  ];

  const seasons = [
    "Kharif (Monsoon)", "Rabi (Winter)", "Zaid (Summer)", "Perennial"
  ];

  const landSizes = [
    "Marginal (< 1 hectare)", "Small (1-2 hectares)", 
    "Medium (2-4 hectares)", "Large (> 4 hectares)"
  ];

  const getSuitabilityColor = (score: number) => {
    if (score >= 80) return "bg-green-500/10 text-green-600";
    if (score >= 60) return "bg-accent/10 text-accent";
    if (score >= 40) return "bg-secondary/10 text-secondary";
    return "bg-muted/50 text-muted-foreground";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="page-title">
            {t("nav.crop_suggestions")}
          </h1>
          <p className="text-muted-foreground">
            Get AI-powered crop recommendations based on your location, soil type, and seasonal conditions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="w-5 h-5 mr-2" />
                Farming Conditions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <MapPin className="w-4 h-4 mr-2" />
                          Location
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-location">
                              <SelectValue placeholder="Select location" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="mumbai-maharashtra">Mumbai, Maharashtra</SelectItem>
                            <SelectItem value="pune-maharashtra">Pune, Maharashtra</SelectItem>
                            <SelectItem value="nagpur-maharashtra">Nagpur, Maharashtra</SelectItem>
                            <SelectItem value="delhi">Delhi</SelectItem>
                            <SelectItem value="chandigarh-punjab">Chandigarh, Punjab</SelectItem>
                            <SelectItem value="ludhiana-punjab">Ludhiana, Punjab</SelectItem>
                            <SelectItem value="lucknow-up">Lucknow, UP</SelectItem>
                            <SelectItem value="kanpur-up">Kanpur, UP</SelectItem>
                            <SelectItem value="jaipur-rajasthan">Jaipur, Rajasthan</SelectItem>
                            <SelectItem value="ahmedabad-gujarat">Ahmedabad, Gujarat</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="soilType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Mountain className="w-4 h-4 mr-2" />
                          Soil Type
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-soil-type">
                              <SelectValue placeholder="Select soil type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {soilTypes.map((soil) => (
                              <SelectItem key={soil} value={soil.toLowerCase().replace(/\s+/g, '-')}>
                                {soil}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="season"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          Season
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-season">
                              <SelectValue placeholder="Select season" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {seasons.map((season) => (
                              <SelectItem key={season} value={season.toLowerCase().replace(/\s+/g, '-')}>
                                {season}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="landSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Land Size</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-land-size">
                              <SelectValue placeholder="Select land size" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {landSizes.map((size) => (
                              <SelectItem key={size} value={size.toLowerCase().replace(/\s+/g, '-')}>
                                {size}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={suggestionsMutation.isPending}
                    data-testid="button-get-suggestions"
                  >
                    {suggestionsMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Get Crop Suggestions
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Results */}
          <div className="lg:col-span-2">
            {suggestions.length > 0 ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold text-foreground">
                    Recommended Crops
                  </h2>
                  <Badge variant="outline">
                    {suggestions.length} suggestions
                  </Badge>
                </div>

                <div className="grid gap-6">
                  {suggestions.map((suggestion, index) => (
                    <Card key={index} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                              <Leaf className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                              <h3 className="text-xl font-semibold text-foreground">
                                {suggestion.crop}
                              </h3>
                              <Badge className={getSuitabilityColor(suggestion.suitabilityScore)}>
                                {suggestion.suitabilityScore}% Suitable
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                          <div className="bg-muted/30 rounded-lg p-4">
                            <h4 className="font-medium text-foreground mb-2 flex items-center">
                              <TrendingUp className="w-4 h-4 mr-2" />
                              Expected Yield
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {suggestion.expectedYield}
                            </p>
                          </div>
                          <div className="bg-muted/30 rounded-lg p-4">
                            <h4 className="font-medium text-foreground mb-2">
                              Profitability
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {suggestion.profitability}
                            </p>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-medium text-foreground mb-2">
                            Why This Crop is Suitable
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {suggestion.reasoning}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Leaf className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Ready for AI Recommendations
                  </h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Fill in your farming conditions to get personalized crop suggestions 
                    based on AI analysis of your location, soil, and seasonal factors.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
