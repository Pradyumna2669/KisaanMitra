import { useEffect } from "react";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  MessageSquare, 
  Plus, 
  Search, 
  Filter,
  TrendingUp,
  Award,
  Clock,
  ThumbsUp,
  Reply
} from "lucide-react";

export default function Community() {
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

  // Mock data for demonstration - in real app this would come from API
  const discussionCategories = [
    { name: "Crop Management", count: 156, color: "bg-primary/10 text-primary" },
    { name: "Disease & Pests", count: 89, color: "bg-destructive/10 text-destructive" },
    { name: "Market Prices", count: 234, color: "bg-secondary/10 text-secondary" },
    { name: "Government Schemes", count: 67, color: "bg-accent/10 text-accent" },
    { name: "Weather & Climate", count: 123, color: "bg-blue-500/10 text-blue-500" },
    { name: "Technology", count: 45, color: "bg-purple-500/10 text-purple-500" },
  ];

  const recentDiscussions = [
    {
      id: 1,
      title: "Best time to plant cotton in Maharashtra?",
      author: "Ramesh Patil",
      authorInitials: "RP",
      category: "Crop Management",
      replies: 12,
      likes: 8,
      timeAgo: "2 hours ago",
      preview: "I'm planning to plant cotton this season. What's the optimal timing considering the current weather patterns?"
    },
    {
      id: 2,
      title: "White spots on tomato leaves - need help!",
      author: "Priya Sharma", 
      authorInitials: "PS",
      category: "Disease & Pests",
      replies: 7,
      likes: 15,
      timeAgo: "4 hours ago",
      preview: "Noticed white spots appearing on my tomato plants. Could this be a fungal infection? Attaching photos..."
    },
    {
      id: 3,
      title: "Rice prices dropped suddenly in Punjab mandis",
      author: "Sukhdev Singh",
      authorInitials: "SS", 
      category: "Market Prices",
      replies: 23,
      likes: 31,
      timeAgo: "6 hours ago",
      preview: "Rice prices have dropped by ₹200 per quintal in the last week. Anyone knows the reason behind this sudden drop?"
    },
    {
      id: 4,
      title: "New PM-KISAN payment received - when to expect next?",
      author: "Meera Devi",
      authorInitials: "MD",
      category: "Government Schemes", 
      replies: 18,
      likes: 25,
      timeAgo: "1 day ago",
      preview: "Just received the PM-KISAN installment. Does anyone know when the next payment is due?"
    },
    {
      id: 5,
      title: "Drip irrigation vs flood irrigation - cost comparison",
      author: "Arjun Reddy",
      authorInitials: "AR",
      category: "Technology",
      replies: 14,
      likes: 22,
      timeAgo: "1 day ago", 
      preview: "Thinking of switching to drip irrigation. Would like to hear from farmers who have made this transition..."
    }
  ];

  const topContributors = [
    { name: "Dr. Agricultural Expert", points: 2450, badge: "Expert" },
    { name: "Experienced Farmer", points: 1890, badge: "Veteran" },
    { name: "Tech Enthusiast", points: 1234, badge: "Helper" },
  ];

  const getCategoryColor = (category: string) => {
    const categoryData = discussionCategories.find(cat => cat.name === category);
    return categoryData?.color || "bg-muted/50 text-muted-foreground";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="page-title">
            {t("nav.community")}
          </h1>
          <p className="text-muted-foreground">
            Connect with fellow farmers, share knowledge, ask questions, and learn from the community
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Action Bar */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search discussions..."
                      className="pl-10"
                      data-testid="search-discussions"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" data-testid="button-filter">
                      <Filter className="w-4 h-4 mr-2" />
                      Filter
                    </Button>
                    <Button size="sm" data-testid="button-new-discussion">
                      <Plus className="w-4 h-4 mr-2" />
                      New Discussion
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Discussion Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Popular Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {discussionCategories.map((category, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-lg border border-border hover:shadow-md transition-shadow cursor-pointer"
                      data-testid={`category-${index}`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${category.color}`}>
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <h3 className="font-medium text-foreground">{category.name}</h3>
                      <p className="text-sm text-muted-foreground">{category.count} discussions</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Discussions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageSquare className="w-5 h-5 mr-2" />
                  Recent Discussions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentDiscussions.map((discussion) => (
                    <div
                      key={discussion.id}
                      className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                      data-testid={`discussion-${discussion.id}`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="text-xs">
                              {discussion.authorInitials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold text-foreground hover:text-primary">
                              {discussion.title}
                            </h3>
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                              <span>by {discussion.author}</span>
                              <span>•</span>
                              <Clock className="w-3 h-3" />
                              <span>{discussion.timeAgo}</span>
                            </div>
                          </div>
                        </div>
                        <Badge className={getCategoryColor(discussion.category)}>
                          {discussion.category}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3">
                        {discussion.preview}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <button className="flex items-center space-x-1 hover:text-primary">
                          <Reply className="w-4 h-4" />
                          <span>{discussion.replies} replies</span>
                        </button>
                        <button className="flex items-center space-x-1 hover:text-primary">
                          <ThumbsUp className="w-4 h-4" />
                          <span>{discussion.likes} likes</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* User Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Your Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Discussions:</span>
                    <span className="font-semibold">3</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Replies:</span>
                    <span className="font-semibold">12</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Likes received:</span>
                    <span className="font-semibold">47</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Reputation:</span>
                    <span className="font-semibold text-primary">156 points</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Contributors */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="w-5 h-5 mr-2" />
                  Top Contributors
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topContributors.map((contributor, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">#{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-foreground text-sm">
                          {contributor.name}
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs">
                            {contributor.badge}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {contributor.points} pts
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Community Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Community Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">2,547</div>
                    <div className="text-sm text-muted-foreground">Active Members</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-secondary">714</div>
                    <div className="text-sm text-muted-foreground">Total Discussions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-accent">3,892</div>
                    <div className="text-sm text-muted-foreground">Total Replies</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-ask-question">
                    <Plus className="w-4 h-4 mr-2" />
                    Ask a Question
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-share-knowledge">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Share Knowledge
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-find-experts">
                    <Users className="w-4 h-4 mr-2" />
                    Find Experts
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
