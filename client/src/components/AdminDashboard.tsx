import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Plus, Users, BookOpen, TrendingUp, Edit, Trash2, Sparkles } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

//todo: remove mock functionality
const mockQuizzes = [
  { id: 1, title: "Mathematics Basics", category: "Math", difficulty: "Easy", questions: 10, attempts: 245, avgScore: 82, status: "published" },
  { id: 2, title: "World History", category: "History", difficulty: "Medium", questions: 15, attempts: 189, avgScore: 75, status: "published" },
  { id: 3, title: "Advanced Physics", category: "Science", difficulty: "Hard", questions: 20, attempts: 97, avgScore: 68, status: "draft" },
];

const mockStats = {
  totalQuizzes: 12,
  totalStudents: 1245,
  avgCompletion: 78,
  totalAttempts: 8934
};

export function AdminDashboard() {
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
            <h1 className="text-2xl font-bold">QuizMaster Admin</h1>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" data-testid="button-profile">Profile</Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
            <p className="text-muted-foreground">Manage quizzes and monitor student performance</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" data-testid="button-ai-generate">
              <Sparkles className="mr-2 h-4 w-4" />
              AI Generate
            </Button>
            <Button data-testid="button-create-quiz">
              <Plus className="mr-2 h-4 w-4" />
              Create Quiz
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-quizzes">{mockStats.totalQuizzes}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-students">{mockStats.totalStudents}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Completion</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-avg-completion">{mockStats.avgCompletion}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Attempts</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-attempts">{mockStats.totalAttempts}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quiz Management</CardTitle>
            <CardDescription>View and manage all quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-6 flex-wrap">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                  data-testid={`button-filter-${cat.toLowerCase()}`}
                >
                  {cat}
                </Button>
              ))}
            </div>

            <div className="space-y-4">
              {filteredQuizzes.map((quiz) => (
                <Card key={quiz.id} className="hover-elevate" data-testid={`card-quiz-${quiz.id}`}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold">{quiz.title}</h3>
                          <Badge variant={getDifficultyColor(quiz.difficulty) as any}>
                            {quiz.difficulty}
                          </Badge>
                          <Badge variant={quiz.status === "published" ? "default" : "secondary"}>
                            {quiz.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{quiz.category}</p>
                        <div className="flex gap-6 text-sm">
                          <span className="text-muted-foreground">
                            {quiz.questions} questions
                          </span>
                          <span className="text-muted-foreground">
                            {quiz.attempts} attempts
                          </span>
                          <span className="text-muted-foreground">
                            {quiz.avgScore}% avg score
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" data-testid={`button-edit-${quiz.id}`}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" data-testid={`button-delete-${quiz.id}`}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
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
