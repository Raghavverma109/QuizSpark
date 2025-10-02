import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Trophy, Medal, Award, Brain } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

//todo: remove mock functionality
const mockLeaderboard = [
  { id: 1, name: "Alex Johnson", score: 2450, quizzes: 45, avgScore: 92, rank: 1 },
  { id: 2, name: "Sarah Chen", score: 2380, quizzes: 42, avgScore: 90, rank: 2 },
  { id: 3, name: "Mike Williams", score: 2290, quizzes: 40, avgScore: 88, rank: 3 },
  { id: 4, name: "Emma Davis", score: 2150, quizzes: 38, avgScore: 85, rank: 4 },
  { id: 5, name: "James Brown", score: 2050, quizzes: 35, avgScore: 83, rank: 5 },
  { id: 6, name: "Lisa Anderson", score: 1980, quizzes: 33, avgScore: 82, rank: 6 },
  { id: 7, name: "Tom Wilson", score: 1890, quizzes: 31, avgScore: 80, rank: 7 },
  { id: 8, name: "You", score: 1850, quizzes: 24, avgScore: 85, rank: 8, isCurrentUser: true },
];

export function Leaderboard() {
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
            <Button variant="ghost" data-testid="button-back">Back to Dashboard</Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold mb-2">Global Leaderboard</h2>
            <p className="text-muted-foreground">Top performers across all quizzes</p>
          </div>

          <div className="flex gap-2 mb-6 justify-center">
            <Button variant="default" size="sm" data-testid="button-filter-all">All Time</Button>
            <Button variant="outline" size="sm" data-testid="button-filter-weekly">Weekly</Button>
            <Button variant="outline" size="sm" data-testid="button-filter-daily">Daily</Button>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {mockLeaderboard.slice(0, 3).map((user, idx) => {
              const positions = ["md:order-2", "md:order-1", "md:order-3"];
              const heights = ["h-32", "h-24", "h-20"];
              
              return (
                <Card key={user.id} className={cn("text-center", positions[idx])}>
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
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    <div className="flex justify-center mb-2">
                      {getRankBadge(user.rank)}
                    </div>
                    <h3 className="font-semibold mb-1">{user.name}</h3>
                    <p className="text-2xl font-bold text-primary mb-1" data-testid={`text-score-${user.rank}`}>{user.score}</p>
                    <p className="text-xs text-muted-foreground">{user.avgScore}% avg</p>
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
                {mockLeaderboard.map((user) => (
                  <div
                    key={user.id}
                    className={cn(
                      "flex items-center gap-4 p-4 rounded-lg border hover-elevate",
                      user.isCurrentUser && "bg-primary/10 border-primary"
                    )}
                    data-testid={`row-user-${user.rank}`}
                  >
                    <div className="flex-shrink-0 w-10">
                      {getRankBadge(user.rank)}
                    </div>
                    
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {user.name}
                        {user.isCurrentUser && (
                          <Badge variant="secondary" className="ml-2">You</Badge>
                        )}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {user.quizzes} quizzes • {user.avgScore}% avg
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xl font-bold text-primary">{user.score}</p>
                      <p className="text-xs text-muted-foreground">points</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
