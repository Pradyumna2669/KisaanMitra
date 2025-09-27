import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "@/hooks/useTranslation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

const profileSchema = z.object({
  state: z.string().min(1, "State is required"),
  landSize: z.string().min(1, "Land size is required"),
  crops: z.array(z.string()).min(1, "Select at least one crop"),
  annualIncome: z.string().min(1, "Annual income range is required"),
  language: z.string().default("en"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  initialData?: Partial<ProfileFormData>;
  onSuccess?: () => void;
}

export function ProfileForm({ initialData, onSuccess }: ProfileFormProps) {
  const { t, language } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      state: initialData?.state || "",
      landSize: initialData?.landSize || "",
      crops: initialData?.crops || [],
      annualIncome: initialData?.annualIncome || "",
      language: initialData?.language || language,
    },
  });

  const profileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      await apiRequest("POST", "/api/profile", data);
    },
    onSuccess: () => {
      toast({
        title: "Profile saved successfully",
        description: "Your farmer profile has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      onSuccess?.();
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
        description: "Failed to save profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    profileMutation.mutate({ ...data, language });
  };

  const states = [
    "Andhra Pradesh", "Assam", "Bihar", "Gujarat", "Haryana", "Karnataka",
    "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan",
    "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal"
  ];

  const crops = [
    { id: "rice", label: t("crop.rice") },
    { id: "wheat", label: t("crop.wheat") },
    { id: "cotton", label: t("crop.cotton") },
    { id: "sugarcane", label: t("crop.sugarcane") },
    { id: "soybean", label: t("crop.soybean") },
    { id: "maize", label: t("crop.maize") },
    { id: "bajra", label: t("crop.bajra") },
    { id: "jowar", label: t("crop.jowar") },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("profile.create")}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="state"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("profile.state")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-state">
                        <SelectValue placeholder={t("profile.state.placeholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {states.map((state) => (
                        <SelectItem key={state} value={state.toLowerCase().replace(/\s+/g, '-')}>
                          {state}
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
                  <FormLabel>{t("profile.land_size")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-land-size">
                        <SelectValue placeholder={t("profile.land_size.placeholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="marginal">{t("land_size.marginal")}</SelectItem>
                      <SelectItem value="small">{t("land_size.small")}</SelectItem>
                      <SelectItem value="medium">{t("land_size.medium")}</SelectItem>
                      <SelectItem value="large">{t("land_size.large")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="crops"
              render={() => (
                <FormItem>
                  <FormLabel>{t("profile.crops")}</FormLabel>
                  <div className="grid grid-cols-2 gap-2">
                    {crops.map((crop) => (
                      <FormField
                        key={crop.id}
                        control={form.control}
                        name="crops"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={crop.id}
                              className="flex flex-row items-start space-x-3 space-y-0"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(crop.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, crop.id])
                                      : field.onChange(
                                          field.value?.filter(
                                            (value) => value !== crop.id
                                          )
                                        );
                                  }}
                                  data-testid={`checkbox-crop-${crop.id}`}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-normal">
                                {crop.label}
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="annualIncome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("profile.income")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-income">
                        <SelectValue placeholder={t("profile.income.placeholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="below-2l">{t("income.below_2l")}</SelectItem>
                      <SelectItem value="2l-5l">{t("income.2l_5l")}</SelectItem>
                      <SelectItem value="5l-10l">{t("income.5l_10l")}</SelectItem>
                      <SelectItem value="above-10l">{t("income.above_10l")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={profileMutation.isPending}
              data-testid="button-save-profile"
            >
              {profileMutation.isPending ? t("common.loading") : t("profile.save")}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
