import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Medal, Award, Brain } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  quizzes: number;
  avgScore: number;
  rank: number;
}

export function Leaderboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: leaderboard, isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard"],
  });

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-gold" />;
      case 2:
        return <Medal className="h-6 w-6 text-muted-foreground" />;
      case 3:
        return <Award className="h-6 w-6 text-warning" />;
      default:
        return <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{rank}</div>;
    }
  };

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">QuizMaster</h1>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button 
              variant="ghost" 
              onClick={() => setLocation("/dashboard")} 
              data-testid="button-back"
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold mb-2">Global Leaderboard</h2>
            <p className="text-muted-foreground">Top performers across all quizzes</p>
          </div>

          {isLoading ? (
            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="pt-6">
                      <Skeleton className="h-32 w-full mb-4" />
                      <Skeleton className="h-4 w-3/4 mx-auto mb-2" />
                      <Skeleton className="h-6 w-1/2 mx-auto" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : leaderboard && leaderboard.length > 0 ? (
            <>
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                {leaderboard.slice(0, 3).map((entry, idx) => {
                  const positions = ["md:order-2", "md:order-1", "md:order-3"];
                  const heights = ["h-32", "h-24", "h-20"];
                  
                  return (
                    <Card key={entry.id} className={cn("text-center", positions[idx])}>
                      <CardContent className="pt-6">
                        <div className={cn("w-full bg-gradient-to-t rounded-t-lg mb-4 flex items-end justify-center", heights[idx], 
                          idx === 0 && "from-gold/20 to-gold/5",
                          idx === 1 && "from-muted/40 to-muted/10",
                          idx === 2 && "from-warning/20 to-warning/5"
                        )}>
                          <Avatar className="h-16 w-16 border-4 border-background mb-2">
                            <AvatarFallback className={cn(
                              idx === 0 && "bg-gold text-gold-foreground",
                              idx === 1 && "bg-muted text-muted-foreground",
                              idx === 2 && "bg-warning text-warning-foreground"
                            )}>
                              {getInitials(entry.name)}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <div className="flex justify-center mb-2">
                          {getRankBadge(entry.rank)}
                        </div>
                        <h3 className="font-semibold mb-1">{entry.name}</h3>
                        <p className="text-2xl font-bold text-primary mb-1" data-testid={`text-score-${entry.rank}`}>{entry.score}</p>
                        <p className="text-xs text-muted-foreground">{entry.avgScore}% avg</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Full Rankings</CardTitle>
                  <CardDescription>See where you stand among all learners</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {leaderboard.map((entry) => {
                      const isCurrentUser = entry.id === user?.id;
                      
                      return (
                        <div
                          key={entry.id}
                          className={cn(
                            "flex items-center gap-4 p-4 rounded-lg border hover-elevate",
                            isCurrentUser && "bg-primary/10 border-primary"
                          )}
                          data-testid={`row-user-${entry.rank}`}
                        >
                          <div className="flex-shrink-0 w-10">
                            {getRankBadge(entry.rank)}
                          </div>
                          
                          <Avatar className="h-10 w-10">
                            <AvatarFallback>{getInitials(entry.name)}</AvatarFallback>
                          </Avatar>

                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">
                              {entry.name}
                              {isCurrentUser && (
                                <Badge variant="secondary" className="ml-2">You</Badge>
                              )}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {entry.quizzes} quizzes • {entry.avgScore}% avg
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-xl font-bold text-primary">{entry.score}</p>
                            <p className="text-xs text-muted-foreground">points</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No leaderboard data available yet. Start taking quizzes to appear on the leaderboard!
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
