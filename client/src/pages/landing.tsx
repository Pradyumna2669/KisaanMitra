import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/useTranslation";
import { 
  Sprout, 
  Calculator, 
  Leaf, 
  Microscope, 
  CloudSun, 
  Users,
  Landmark,
  Star,
  Rocket,
  Play,
  Check
} from "lucide-react";

export default function Landing() {
  const { t } = useTranslation();

  const features = [
    {
      icon: Landmark,
      title: t("feature.schemes.title"),
      description: t("feature.schemes.description"),
      color: "bg-primary/10 text-primary",
      buttonColor: "bg-primary hover:bg-primary/90 text-primary-foreground",
      features: ["Central & State schemes", "Eligibility checker", "Direct application links"]
    },
    {
      icon: Calculator,
      title: t("feature.calculator.title"),
      description: t("feature.calculator.description"),
      color: "bg-secondary/10 text-secondary",
      buttonColor: "bg-secondary hover:bg-secondary/90 text-secondary-foreground",
      features: ["Real-time market prices", "Cost breakdown analysis", "ROI calculations"]
    },
    {
      icon: Leaf,
      title: t("feature.suggestions.title"),
      description: t("feature.suggestions.description"),
      color: "bg-accent/10 text-accent",
      buttonColor: "bg-accent hover:bg-accent/90 text-accent-foreground",
      features: ["Location-based analysis", "Soil compatibility", "Weather integration"]
    },
    {
      icon: Microscope,
      title: t("feature.disease.title"),
      description: t("feature.disease.description"),
      color: "bg-destructive/10 text-destructive",
      buttonColor: "bg-destructive hover:bg-destructive/90 text-destructive-foreground",
      features: ["Instant photo analysis", "Treatment suggestions", "Prevention tips"]
    },
    {
      icon: CloudSun,
      title: "Weather & Market Insights",
      description: "Get localized weather forecasts and real-time market prices from nearby mandis.",
      color: "bg-blue-500/10 text-blue-500",
      buttonColor: "bg-blue-500 hover:bg-blue-600 text-white",
      features: ["7-day weather forecast", "Live market prices", "Price trend analysis"]
    },
    {
      icon: Users,
      title: "Farmer Community",
      description: "Connect with fellow farmers, share experiences, ask questions, and learn from the community.",
      color: "bg-purple-500/10 text-purple-500",
      buttonColor: "bg-purple-500 hover:bg-purple-600 text-white",
      features: ["Expert discussions", "Knowledge sharing", "Regional groups"]
    },
  ];

  const stats = [
    { value: "50K+", label: "Active Farmers" },
    { value: "150+", label: "Government Schemes" },
    { value: "95%", label: "Disease Detection Accuracy" },
    { value: "28", label: "Indian States Covered" },
  ];

  const testimonials = [
    {
      name: "Ramesh Patil",
      location: "Maharashtra",
      text: "The disease detection feature saved my cotton crop. Got instant diagnosis and treatment recommendations in Marathi!",
    },
    {
      name: "Priya Sharma",
      location: "Punjab",
      text: "Found 3 government schemes I was eligible for but didn't know about. Got ₹50,000 in financial support!",
    },
    {
      name: "Arjun Singh",
      location: "Uttar Pradesh",
      text: "The crop profitability calculator helped me switch to vegetables. Increased my income by 40% this year!",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 to-accent/10 py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              {t("landing.hero.title")}
            </h2>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
              {t("landing.hero.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
                asChild
                data-testid="button-get-started"
              >
                <a href="/api/login">
                  <Rocket className="w-5 h-5 mr-2" />
                  {t("landing.hero.get_started")}
                </a>
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                data-testid="button-watch-demo"
              >
                <Play className="w-5 h-5 mr-2" />
                {t("landing.hero.watch_demo")}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-12 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-primary mb-2" data-testid={`stat-${index}`}>
                  {stat.value}
                </div>
                <p className="text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Comprehensive Farming Solutions
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to make informed farming decisions in one place
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="hover:shadow-xl transition-shadow" data-testid={`feature-card-${index}`}>
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${feature.color}`}>
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {feature.description}
                  </p>
                  <div className="space-y-2 text-sm mb-4">
                    {feature.features.map((item, idx) => (
                      <div key={idx} className="flex items-center text-muted-foreground">
                        <Check className="w-4 h-4 mr-2 text-primary" />
                        {item}
                      </div>
                    ))}
                  </div>
                  <Button 
                    className={`w-full ${feature.buttonColor}`}
                    asChild
                    data-testid={`button-feature-${index}`}
                  >
                    <a href="/api/login">Explore</a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Trusted by Farmers Across India
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Real stories from farmers who've benefited from Krisak Sarathi
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} data-testid={`testimonial-${index}`}>
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{testimonial.name}</h4>
                      <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground mb-4">"{testimonial.text}"</p>
                  <div className="flex text-secondary">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-primary to-accent">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Start Your Smart Farming Journey Today
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Join thousands of farmers who've already transformed their farming with AI-powered insights
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                className="bg-white hover:bg-gray-100 text-primary shadow-lg"
                asChild
                data-testid="button-cta-signup"
              >
                <a href="/api/login">
                  <Rocket className="w-5 h-5 mr-2" />
                  Create Free Account
                </a>
              </Button>
            </div>
            <p className="text-white/80 text-sm mt-4">
              ✓ Free to use ✓ Available in Hindi & Marathi ✓ Works on any device
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Sprout className="text-primary-foreground text-xl" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">{t("app.title")}</h3>
                <p className="text-sm text-muted-foreground">{t("app.subtitle")}</p>
              </div>
            </div>
            <p className="text-muted-foreground max-w-md mx-auto mb-4">
              Empowering Indian farmers with AI-powered tools, government scheme recommendations, 
              and real-time agricultural insights in their local language.
            </p>
            <p className="text-muted-foreground">
              © 2024 Krisak Sarathi. Made with ❤️ for Indian farmers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
