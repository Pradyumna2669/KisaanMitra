import { useState, useEffect, useRef } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Microscope, 
  Upload, 
  Camera, 
  AlertTriangle, 
  CheckCircle, 
  History,
  Loader2,
  X
} from "lucide-react";

export default function DiseaseDetection() {
  const { t } = useTranslation();
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const { data: history } = useQuery({
    queryKey: ["/api/disease-detection/history"],
    retry: false,
    enabled: isAuthenticated,
  });

  const detectionMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      const response = await fetch('/api/disease-detection', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`${response.status}: ${text}`);
      }
      
      return await response.json();
    },
    onSuccess: (data) => {
      setResult(data);
      toast({
        title: "Analysis Complete",
        description: "Plant disease analysis has been completed!",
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
        description: "Failed to analyze image. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File Type",
          description: "Please select an image file.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setResult(null);
    }
  };

  const handleAnalyze = () => {
    if (selectedFile) {
      detectionMutation.mutate(selectedFile);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "bg-green-500/10 text-green-600";
    if (confidence >= 60) return "bg-accent/10 text-accent";
    if (confidence >= 40) return "bg-secondary/10 text-secondary";
    return "bg-destructive/10 text-destructive";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="page-title">
            {t("nav.disease_detection")}
          </h1>
          <p className="text-muted-foreground">
            Upload a photo of your crop leaves to get instant AI-powered disease diagnosis and treatment recommendations
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Camera className="w-5 h-5 mr-2" />
                Upload Plant Image
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {!previewUrl ? (
                  <div
                    className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                    data-testid="upload-area"
                  >
                    <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-2">
                      Upload Crop Image
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Click to browse or drag and drop an image of crop leaves
                    </p>
                    <Badge variant="outline">
                      JPG, PNG up to 5MB
                    </Badge>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative">
                      <img
                        src={previewUrl}
                        alt="Selected crop image"
                        className="w-full h-64 object-cover rounded-lg"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={clearSelection}
                        data-testid="button-clear-image"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button
                        onClick={handleAnalyze}
                        disabled={detectionMutation.isPending}
                        className="flex-1"
                        data-testid="button-analyze"
                      >
                        {detectionMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Microscope className="w-4 h-4 mr-2" />
                            Analyze Disease
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        data-testid="button-change-image"
                      >
                        Change Image
                      </Button>
                    </div>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  data-testid="file-input"
                />

                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    For best results, take clear photos of affected leaves in good lighting. 
                    Ensure the diseased areas are visible and the image is in focus.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>

          {/* Results Section */}
          <div className="space-y-6">
            {result ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Microscope className="w-5 h-5 mr-2" />
                      Detection Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-foreground">
                            {result.diseaseName === "Healthy plant" ? (
                              <span className="flex items-center">
                                <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                                Healthy Plant
                              </span>
                            ) : (
                              result.diseaseName
                            )}
                          </h3>
                          <Badge className={getConfidenceColor(result.confidence)}>
                            {result.confidence}% Confidence
                          </Badge>
                        </div>
                      </div>

                      {result.symptoms && result.symptoms.length > 0 && (
                        <div>
                          <h4 className="font-medium text-foreground mb-2">
                            Observable Symptoms:
                          </h4>
                          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                            {result.symptoms.map((symptom: string, index: number) => (
                              <li key={index}>{symptom}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {result.diseaseName !== "Healthy plant" && (
                  <>
                    <Card>
                      <CardHeader>
                        <CardTitle>Treatment Recommendations</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          <p className="text-muted-foreground whitespace-pre-wrap">
                            {result.treatment}
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Prevention Measures</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="prose prose-sm max-w-none dark:prose-invert">
                          <p className="text-muted-foreground whitespace-pre-wrap">
                            {result.prevention}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                )}
              </>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Microscope className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Ready for Disease Detection
                  </h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Upload a clear image of your crop leaves to get instant AI-powered 
                    disease diagnosis with treatment and prevention recommendations.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Detection History */}
            {history && (history as any)?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <History className="w-5 h-5 mr-2" />
                    Recent Detections
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(history as any).slice(0, 3).map((detection: any, index: number) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-b-0">
                        <div>
                          <div className="font-medium text-foreground">
                            {detection.detectedDisease}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(detection.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <Badge className={getConfidenceColor(parseFloat(detection.confidence))}>
                          {parseFloat(detection.confidence).toFixed(0)}%
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
