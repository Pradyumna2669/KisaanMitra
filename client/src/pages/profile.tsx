import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProfileForm } from "@/components/profile-form";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { 
  User, 
  MapPin, 
  Crop, 
  DollarSign, 
  Calendar,
  Edit,
  CheckCircle,
  AlertCircle
} from "lucide-react";

export default function Profile() {
  const { t } = useTranslation();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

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

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["/api/profile"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Check if profile is complete
  useEffect(() => {
    if (!profileLoading && !profile) {
      setIsEditing(true);
    }
  }, [profile, profileLoading]);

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

  const handleProfileSaved = () => {
    setIsEditing(false);
    toast({
      title: "Profile Updated",
      description: "Your farmer profile has been successfully updated!",
    });
  };

  const formatLandSize = (landSize: string) => {
    const sizeMap: Record<string, string> = {
      'marginal': t("land_size.marginal"),
      'small': t("land_size.small"),
      'medium': t("land_size.medium"),
      'large': t("land_size.large"),
    };
    return sizeMap[landSize] || landSize;
  };

  const formatIncome = (income: string) => {
    const incomeMap: Record<string, string> = {
      'below-2l': t("income.below_2l"),
      '2l-5l': t("income.2l_5l"),
      '5l-10l': t("income.5l_10l"),
      'above-10l': t("income.above_10l"),
    };
    return incomeMap[income] || income;
  };

  const formatCrops = (crops: string[]) => {
    const cropMap: Record<string, string> = {
      'rice': t("crop.rice"),
      'wheat': t("crop.wheat"),
      'cotton': t("crop.cotton"),
      'sugarcane': t("crop.sugarcane"),
      'soybean': t("crop.soybean"),
      'maize': t("crop.maize"),
      'bajra': t("crop.bajra"),
      'jowar': t("crop.jowar"),
    };
    return crops.map(crop => cropMap[crop] || crop);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="page-title">
            {t("nav.profile")}
          </h1>
          <p className="text-muted-foreground">
            Manage your farmer profile and personal information
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                Profile Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-1">
                  {(user as any)?.firstName ? `${(user as any).firstName} ${(user as any).lastName || ''}`.trim() : (user as any)?.email || 'Farmer'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {user?.email}
                </p>
                {profile ? (
                  <Badge className="mt-2 bg-green-500/10 text-green-600">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Profile Complete
                  </Badge>
                ) : (
                  <Badge variant="outline" className="mt-2 text-accent">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Profile Incomplete
                  </Badge>
                )}
              </div>

              {profile && (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center text-muted-foreground">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span className="capitalize">
                      {profile.state.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Crop className="w-4 h-4 mr-2" />
                    <span>{formatLandSize(profile.landSize)}</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <DollarSign className="w-4 h-4 mr-2" />
                    <span>{formatIncome(profile.annualIncome)}</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>
                      Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}

              <Button 
                variant="outline" 
                className="w-full mt-6"
                onClick={() => setIsEditing(!isEditing)}
                data-testid="button-edit-profile"
              >
                <Edit className="w-4 h-4 mr-2" />
                {isEditing ? 'Cancel Edit' : 'Edit Profile'}
              </Button>
            </CardContent>
          </Card>

          {/* Profile Form or Details */}
          <div className="lg:col-span-2">
            {isEditing ? (
              <ProfileForm 
                initialData={profile}
                onSuccess={handleProfileSaved}
              />
            ) : profile ? (
              <div className="space-y-6">
                {/* Farming Details */}
                <Card>
                  <CardHeader>
                    <CardTitle>Farming Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-foreground mb-2">State</h4>
                        <p className="text-muted-foreground capitalize">
                          {profile.state.replace('-', ' ')}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Land Size</h4>
                        <p className="text-muted-foreground">
                          {formatLandSize(profile.landSize)}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Annual Income</h4>
                        <p className="text-muted-foreground">
                          {formatIncome(profile.annualIncome)}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Language Preference</h4>
                        <p className="text-muted-foreground capitalize">
                          {profile.language === 'en' ? 'English' : 
                           profile.language === 'hi' ? 'हिंदी' : 'मराठी'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Crops */}
                <Card>
                  <CardHeader>
                    <CardTitle>Main Crops</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {formatCrops(profile.crops).map((crop, index) => (
                        <Badge key={index} variant="outline">
                          {crop}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Account Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Email</h4>
                        <p className="text-muted-foreground">{user?.email}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Member Since</h4>
                        <p className="text-muted-foreground">
                          {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Profile Created</h4>
                        <p className="text-muted-foreground">
                          {new Date(profile.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Last Updated</h4>
                        <p className="text-muted-foreground">
                          {new Date(profile.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Profile Not Complete
                  </h3>
                  <p className="text-muted-foreground max-w-md mx-auto mb-6">
                    Complete your farmer profile to get personalized recommendations, 
                    government scheme suggestions, and tailored agricultural insights.
                  </p>
                  <Button onClick={() => setIsEditing(true)} data-testid="button-create-profile">
                    <User className="w-4 h-4 mr-2" />
                    Create Profile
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
