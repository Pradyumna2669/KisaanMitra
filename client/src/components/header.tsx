import { Button } from "@/components/ui/button";
import { LanguageSelector } from "@/components/language-selector";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/hooks/useAuth";
import { Sprout, User, LogOut } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();

  const navigation = [
    { href: "/", label: t("nav.home") },
    { href: "/schemes", label: t("nav.schemes") },
    { href: "/calculator", label: t("nav.calculator") },
    { href: "/crop-suggestions", label: t("nav.crop_suggestions") },
    { href: "/disease-detection", label: t("nav.disease_detection") },
    { href: "/weather-market", label: t("nav.weather_market") },
    { href: "/community", label: t("nav.community") },
  ];

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Sprout className="text-primary-foreground text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground" data-testid="app-title">
                {t("app.title")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("app.subtitle")}</p>
            </div>
          </Link>

          {/* Navigation for authenticated users */}
          {isAuthenticated && (
            <nav className="hidden md:flex items-center space-x-1">
              {navigation.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={location === item.href ? "default" : "ghost"}
                    size="sm"
                    data-testid={`nav-${item.href.slice(1) || 'home'}`}
                  >
                    {item.label}
                  </Button>
                </Link>
              ))}
            </nav>
          )}

          <div className="flex items-center space-x-4">
            <LanguageSelector />

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" data-testid="user-menu">
                    <User className="w-4 h-4 mr-2" />
                    {(user as any)?.firstName || (user as any)?.email || "User"}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/profile" data-testid="link-profile">
                      <User className="w-4 h-4 mr-2" />
                      {t("nav.profile")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/api/logout" data-testid="button-logout">
                      <LogOut className="w-4 h-4 mr-2" />
                      {t("header.logout")}
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild data-testid="button-login">
                <a href="/api/login">
                  <User className="w-4 h-4 mr-2" />
                  {t("header.login")}
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
