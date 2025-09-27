import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Calculator, TrendingUp, IndianRupee, BarChart3 } from "lucide-react";

const calculatorSchema = z.object({
  crop: z.string().min(1, "Crop selection is required"),
  landArea: z.number().min(0.1, "Land area must be at least 0.1 hectares"),
  location: z.string().min(1, "Location is required"),
  costs: z.object({
    seeds: z.number().min(0, "Seeds cost cannot be negative"),
    fertilizer: z.number().min(0, "Fertilizer cost cannot be negative"),
    labor: z.number().min(0, "Labor cost cannot be negative"),
    machinery: z.number().min(0, "Machinery cost cannot be negative"),
    irrigation: z.number().min(0, "Irrigation cost cannot be negative"),
    other: z.number().min(0, "Other costs cannot be negative"),
  }),
});

type CalculatorFormData = z.infer<typeof calculatorSchema>;

export default function CropCalculator() {
  const { t } = useTranslation();
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [results, setResults] = useState<any>(null);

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

  const form = useForm<CalculatorFormData>({
    resolver: zodResolver(calculatorSchema),
    defaultValues: {
      crop: "",
      landArea: 1,
      location: "",
      costs: {
        seeds: 0,
        fertilizer: 0,
        labor: 0,
        machinery: 0,
        irrigation: 0,
        other: 0,
      },
    },
  });

  const calculatorMutation = useMutation({
    mutationFn: async (data: CalculatorFormData) => {
      const response = await apiRequest("POST", "/api/crops/profitability", data);
      return await response.json();
    },
    onSuccess: (data) => {
      setResults(data);
      toast({
        title: "Analysis Complete",
        description: "Crop profitability analysis has been generated!",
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
        description: "Failed to calculate profitability. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CalculatorFormData) => {
    calculatorMutation.mutate(data);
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

  const crops = [
    "Rice", "Wheat", "Cotton", "Sugarcane", "Soybean", "Maize", "Bajra", "Jowar",
    "Groundnut", "Mustard", "Sunflower", "Tomato", "Onion", "Potato", "Cabbage"
  ];

  const totalCosts = Object.values(form.watch("costs")).reduce((sum, cost) => sum + (cost || 0), 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="page-title">
            {t("nav.calculator")}
          </h1>
          <p className="text-muted-foreground">
            Calculate expected profits and returns for your crops based on input costs and market conditions
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="w-5 h-5 mr-2" />
                Crop Details & Costs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="crop"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Crop Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-crop">
                              <SelectValue placeholder="Select crop" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {crops.map((crop) => (
                              <SelectItem key={crop} value={crop.toLowerCase()}>
                                {crop}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="landArea"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Land Area (hectares)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.1"
                              min="0.1"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              data-testid="input-land-area"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Mumbai, Maharashtra"
                              {...field}
                              data-testid="input-location"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div>
                    <Label className="text-base font-semibold mb-4 block">
                      Input Costs (₹)
                    </Label>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="costs.seeds"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Seeds</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                data-testid="input-cost-seeds"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="costs.fertilizer"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Fertilizer</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                data-testid="input-cost-fertilizer"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="costs.labor"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Labor</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                data-testid="input-cost-labor"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="costs.machinery"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Machinery</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                data-testid="input-cost-machinery"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="costs.irrigation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Irrigation</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                data-testid="input-cost-irrigation"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="costs.other"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Other Costs</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                {...field}
                                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                data-testid="input-cost-other"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="bg-muted/30 rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total Input Costs:</span>
                      <span className="text-lg font-bold text-primary">
                        ₹{totalCosts.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={calculatorMutation.isPending}
                    data-testid="button-calculate"
                  >
                    {calculatorMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Calculating...
                      </>
                    ) : (
                      <>
                        <Calculator className="w-4 h-4 mr-2" />
                        Calculate Profitability
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Results */}
          <div className="space-y-6">
            {results ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="w-5 h-5 mr-2" />
                      Profitability Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4">
                          <div className="text-sm text-muted-foreground">Expected Yield</div>
                          <div className="text-2xl font-bold text-blue-600">
                            {results.estimatedYield} quintals
                          </div>
                        </div>
                        <div className="bg-green-50 dark:bg-green-950 rounded-lg p-4">
                          <div className="text-sm text-muted-foreground">Gross Income</div>
                          <div className="text-2xl font-bold text-green-600">
                            ₹{results.grossIncome.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="bg-red-50 dark:bg-red-950 rounded-lg p-4">
                          <div className="text-sm text-muted-foreground">Total Costs</div>
                          <div className="text-2xl font-bold text-red-600">
                            ₹{results.totalCosts.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div className="bg-primary/10 rounded-lg p-4">
                          <div className="text-sm text-muted-foreground">Net Profit</div>
                          <div className="text-2xl font-bold text-primary">
                            ₹{results.netProfit.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-accent/10 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">Profit Margin:</span>
                          <span className="text-2xl font-bold text-accent">
                            {results.profitMargin.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <BarChart3 className="w-5 h-5 mr-2" />
                      Detailed Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <p className="text-muted-foreground whitespace-pre-wrap">
                        {results.breakdownAnalysis}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <IndianRupee className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">
                    Ready to Calculate Profitability
                  </h3>
                  <p className="text-muted-foreground">
                    Fill in your crop details and input costs to get a comprehensive 
                    profitability analysis with AI-powered insights.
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
