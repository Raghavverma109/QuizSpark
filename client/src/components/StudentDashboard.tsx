import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Trophy, Clock, BookOpen, PlayCircle, TrendingUp } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

//todo: remove mock functionality
const mockQuizzes = [
  { id: 1, title: "Mathematics Basics", category: "Math", difficulty: "Easy", questions: 10, time: 15 },
  { id: 2, title: "World History", category: "History", difficulty: "Medium", questions: 15, time: 20 },
  { id: 3, title: "Advanced Physics", category: "Science", difficulty: "Hard", questions: 20, time: 30 },
  { id: 4, title: "English Grammar", category: "Language", difficulty: "Easy", questions: 12, time: 15 },
];

const mockStats = {
  quizzesTaken: 24,
  avgScore: 85,
  totalTime: 320,
  rank: 12
};

export function StudentDashboard() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = ["All", "Math", "Science", "History", "Language"];

  const filteredQuizzes = selectedCategory === "All" 
    ? mockQuizzes 
    : mockQuizzes.filter(q => q.category === selectedCategory);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy": return "success";
      case "Medium": return "warning";
      case "Hard": return "destructive";
      default: return "secondary";
    }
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
            <Button variant="ghost" data-testid="button-profile">Profile</Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Welcome back, Student!</h2>
          <p className="text-muted-foreground">Continue your learning journey</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quizzes Taken</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-quizzes-taken">{mockStats.quizzesTaken}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-avg-score">{mockStats.avgScore}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Time Spent</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-time-spent">{mockStats.totalTime} min</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Leaderboard Rank</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-rank">#{mockStats.rank}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Available Quizzes</CardTitle>
            <CardDescription>Choose a quiz to start learning</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-6 flex-wrap">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                  data-testid={`button-category-${cat.toLowerCase()}`}
                >
                  {cat}
                </Button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredQuizzes.map((quiz) => (
                <Card key={quiz.id} className="hover-elevate" data-testid={`card-quiz-${quiz.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-lg">{quiz.title}</CardTitle>
                      <Badge variant={getDifficultyColor(quiz.difficulty) as any}>
                        {quiz.difficulty}
                      </Badge>
                    </div>
                    <CardDescription>{quiz.category}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-4 w-4" />
                        {quiz.questions} questions
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {quiz.time} min
                      </span>
                    </div>
                    <Button className="w-full" data-testid={`button-start-${quiz.id}`}>
                      <PlayCircle className="mr-2 h-4 w-4" />
                      Start Quiz
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
