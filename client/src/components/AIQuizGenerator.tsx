import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Brain, Sparkles, CheckCircle, Edit, Trash2 } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { InsertQuiz, InsertQuestion } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";

interface GeneratedQuestion {
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export function AIQuizGenerator() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [inputText, setInputText] = useState("");
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState("Medium");
  const [category, setCategory] = useState("Math");
  const [quizTitle, setQuizTitle] = useState("");
  const [generated, setGenerated] = useState(false);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/generate-quiz", {
        topic,
        content: inputText,
        numQuestions,
        difficulty
      });
      return res.json();
    },
    onSuccess: (data: { questions: GeneratedQuestion[] }) => {
      setQuestions(data.questions);
      setGenerated(true);
      setQuizTitle(topic || "AI Generated Quiz");
    },
    onError: (error: Error) => {
      toast({
        title: "Generation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("User not authenticated");

      const quizPayload: InsertQuiz = {
        title: quizTitle || topic || "AI Generated Quiz",
        category,
        difficulty,
        timePerQuestion: 30,
        creatorId: user.id,
        status: "published"
      };

      const quizRes = await apiRequest("POST", "/api/quizzes", quizPayload);
      const quiz = await quizRes.json();

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const questionPayload: InsertQuestion = {
          quizId: quiz.id,
          text: q.text,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          order: i
        };
        await apiRequest("POST", `/api/quizzes/${quiz.id}/questions`, questionPayload);
      }

      return quiz;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quizzes"] });
      toast({
        title: "Success",
        description: "Quiz published successfully",
      });
      setLocation("/admin");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!topic && !inputText) {
      toast({
        title: "Validation Error",
        description: "Please provide a topic or content to generate questions from",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate();
  };

  const handleDelete = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handlePublish = () => {
    if (questions.length === 0) {
      toast({
        title: "Validation Error",
        description: "No questions to publish",
        variant: "destructive",
      });
      return;
    }
    publishMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">AI Quiz Generator</h1>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" onClick={() => setLocation("/admin")} data-testid="button-back">Back to Dashboard</Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {!generated ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-primary" />
                Generate Quiz Questions with AI
              </CardTitle>
              <CardDescription>
                Enter a topic or paste text content, and our AI will automatically generate quiz questions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="topic">Topic or Subject</Label>
                <Input
                  id="topic"
                  placeholder="e.g., Photosynthesis, World War II, Algebra"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  data-testid="input-topic"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Or Paste Content (Optional)</Label>
                <Textarea
                  id="content"
                  placeholder="Paste a paragraph or article text here, and the AI will generate questions based on the content..."
                  rows={8}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  data-testid="input-content"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="num">Number of Questions</Label>
                  <Input
                    id="num"
                    type="number"
                    min="1"
                    max="20"
                    value={numQuestions}
                    onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                    data-testid="input-num-questions"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="diff">Difficulty Level</Label>
                  <select
                    id="diff"
                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    data-testid="select-difficulty"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  data-testid="select-category"
                >
                  <option value="Math">Math</option>
                  <option value="Science">Science</option>
                  <option value="History">History</option>
                  <option value="Language">Language</option>
                </select>
              </div>

              <Button
                className="w-full"
                onClick={handleGenerate}
                disabled={generateMutation.isPending || (!topic && !inputText)}
                data-testid="button-generate"
              >
                {generateMutation.isPending ? (
                  <>
                    <Sparkles className="mr-2 h-4 w-4 animate-pulse" />
                    Generating Questions...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Quiz Questions
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle>Generated Questions</CardTitle>
                    <CardDescription>Review questions before publishing</CardDescription>
                  </div>
                  <div className="space-y-2">
                    <Input
                      placeholder="Quiz Title"
                      value={quizTitle}
                      onChange={(e) => setQuizTitle(e.target.value)}
                      data-testid="input-quiz-title"
                    />
                  </div>
                  <Button 
                    onClick={handlePublish} 
                    disabled={publishMutation.isPending}
                    data-testid="button-publish"
                  >
                    {publishMutation.isPending ? "Publishing..." : "Publish Quiz"}
                  </Button>
                </div>
              </CardHeader>
            </Card>

            {questions.map((question, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <Badge variant="secondary">Question {index + 1}</Badge>
                        <Badge variant="secondary">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          AI Generated
                        </Badge>
                      </div>
                      <p className="text-lg font-medium mt-2">{question.text}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(index)}
                        data-testid={`button-delete-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    {question.options.map((option, optIndex) => (
                      <div
                        key={optIndex}
                        className={`p-3 rounded-md border ${
                          optIndex === question.correctAnswer
                            ? "border-success bg-success/10"
                            : "border-border"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {optIndex === question.correctAnswer && (
                            <CheckCircle className="h-4 w-4 text-success flex-shrink-0" />
                          )}
                          <span>{option}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {question.explanation && (
                    <Card className="bg-muted">
                      <CardContent className="pt-4">
                        <p className="text-sm font-medium mb-1">Explanation:</p>
                        <p className="text-sm text-muted-foreground">{question.explanation}</p>
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>
            ))}

            <div className="flex gap-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setGenerated(false)}
                data-testid="button-regenerate"
              >
                Generate More Questions
              </Button>
              <Button
                className="flex-1"
                onClick={handlePublish}
                disabled={publishMutation.isPending}
                data-testid="button-publish-final"
              >
                {publishMutation.isPending ? "Publishing..." : "Publish Quiz"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
