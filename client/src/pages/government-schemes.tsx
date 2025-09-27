import { useState, useEffect } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Landmark, ExternalLink, Sparkles, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function GovernmentSchemes() {
  const { t } = useTranslation();
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [showRecommendations, setShowRecommendations] = useState(false);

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

  const { data: schemes, isLoading: schemesLoading } = useQuery({
    queryKey: ["/api/schemes"],
    retry: false,
    enabled: isAuthenticated,
  });

  const recommendationsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/schemes/recommendations");
      return await response.json();
    },
    onSuccess: (data) => {
      setShowRecommendations(true);
      toast({
        title: "Recommendations Generated",
        description: "Found personalized scheme recommendations for you!",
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
        description: "Failed to get recommendations. Please try again.",
        variant: "destructive",
      });
    },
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

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "Financial Support": "bg-primary/10 text-primary",
      "Irrigation": "bg-blue-500/10 text-blue-500",
      "Organic Farming": "bg-green-500/10 text-green-500",
      "Soil Management": "bg-accent/10 text-accent",
      "Risk Management": "bg-destructive/10 text-destructive",
      "Technology": "bg-purple-500/10 text-purple-500",
    };
    return colors[category] || "bg-muted/50 text-muted-foreground";
  };

  const displayedSchemes = showRecommendations 
    ? (recommendationsMutation.data?.recommendations || []).map((rec: any) => ({
        ...(schemes as any)?.find((s: any) => s.id === rec.schemeId),
        suitabilityScore: rec.suitabilityScore,
        reasoning: rec.reasoning,
        eligibilityMatch: rec.eligibilityMatch,
      }))
    : schemes || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="page-title">
            {t("nav.schemes")}
          </h1>
          <p className="text-muted-foreground">
            Discover government schemes that can benefit your farming operations
          </p>
        </div>

        {/* Profile Check */}
        {!profile && profile !== null && (
          <Card className="mb-8 border-accent bg-accent/5">
            <CardContent className="p-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-6 h-6 text-accent flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-foreground mb-2">
                    Complete Your Profile for Personalized Recommendations
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Create your farmer profile to get AI-powered scheme recommendations 
                    tailored to your specific situation, location, and farming practices.
                  </p>
                  <Button asChild>
                    <a href="/profile" data-testid="button-complete-profile">
                      Complete Profile
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI Recommendations */}
        {profile && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="w-5 h-5 mr-2" />
                AI-Powered Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Get personalized government scheme recommendations based on your farmer profile, 
                land size, crops, and eligibility criteria.
              </p>
              <Button
                onClick={() => recommendationsMutation.mutate()}
                disabled={recommendationsMutation.isPending}
                data-testid="button-get-recommendations"
              >
                {recommendationsMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Get My Recommendations
                  </>
                )}
              </Button>
              {showRecommendations && (
                <div className="mt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowRecommendations(false)}
                    data-testid="button-show-all-schemes"
                  >
                    Show All Schemes
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Schemes List */}
        <div className="space-y-6">
          {schemesLoading ? (
            Array.from({ length: 6 }).map((_, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <div className="flex space-x-2">
                      <Skeleton className="h-6 w-20" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : displayedSchemes.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <Landmark className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  No schemes available at the moment. Please check back later.
                </p>
              </CardContent>
            </Card>
          ) : (
            displayedSchemes.map((scheme: any, index: number) => (
              <Card key={scheme.id || index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        {scheme.name}
                      </h3>
                      {scheme.suitabilityScore && (
                        <div className="mb-2">
                          <Badge variant="outline" className="mr-2">
                            {scheme.suitabilityScore}% Match
                          </Badge>
                          {scheme.eligibilityMatch && (
                            <Badge className="bg-green-500/10 text-green-600">
                              Eligible
                            </Badge>
                          )}
                        </div>
                      )}
                      <p className="text-muted-foreground mb-4">
                        {scheme.description}
                      </p>
                      {scheme.reasoning && (
                        <div className="bg-muted/30 rounded-lg p-3 mb-4">
                          <p className="text-sm text-muted-foreground">
                            <strong>Why this scheme suits you:</strong> {scheme.reasoning}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="font-medium text-foreground mb-2">Eligibility Criteria</h4>
                      <p className="text-sm text-muted-foreground">
                        {scheme.eligibilityCriteria}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground mb-2">Key Benefits</h4>
                      <p className="text-sm text-muted-foreground">
                        {scheme.benefits}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge className={getCategoryColor(scheme.category)}>
                        {scheme.category}
                      </Badge>
                      {scheme.targetStates && scheme.targetStates.length > 0 && (
                        <Badge variant="outline">
                          {scheme.targetStates.join(", ")}
                        </Badge>
                      )}
                    </div>
                    
                    {scheme.officialUrl && (
                      <Button asChild data-testid={`button-apply-scheme-${index}`}>
                        <a 
                          href={scheme.officialUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          Apply Now
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
