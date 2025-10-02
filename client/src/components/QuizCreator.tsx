import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Plus, Trash2, GripVertical } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { InsertQuiz, InsertQuestion } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";

interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export function QuizCreator() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [quizData, setQuizData] = useState({
    title: "",
    category: "Math",
    difficulty: "Easy",
    timePerQuestion: 30,
    status: "draft"
  });

  const [questions, setQuestions] = useState<Question[]>([
    {
      id: 1,
      text: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      explanation: ""
    }
  ]);

  const createQuizMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("User not authenticated");
      
      const quizPayload: InsertQuiz = {
        title: quizData.title,
        category: quizData.category,
        difficulty: quizData.difficulty,
        timePerQuestion: quizData.timePerQuestion,
        creatorId: user.id,
        status: quizData.status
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
        description: "Quiz created successfully",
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

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now(),
        text: "",
        options: ["", "", "", ""],
        correctAnswer: 0,
        explanation: ""
      }
    ]);
  };

  const removeQuestion = (id: number) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const updateQuestion = (id: number, field: string, value: any) => {
    setQuestions(questions.map(q => 
      q.id === id ? { ...q, [field]: value } : q
    ));
  };

  const updateOption = (questionId: number, optionIndex: number, value: string) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId) {
        const newOptions = [...q.options];
        newOptions[optionIndex] = value;
        return { ...q, options: newOptions };
      }
      return q;
    }));
  };

  const handleSave = () => {
    if (!quizData.title.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a quiz title",
        variant: "destructive",
      });
      return;
    }

    const hasEmptyQuestions = questions.some(q => !q.text.trim() || q.options.some(o => !o.trim()));
    if (hasEmptyQuestions) {
      toast({
        title: "Validation Error",
        description: "Please fill in all question texts and options",
        variant: "destructive",
      });
      return;
    }

    createQuizMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold">Create Quiz</h1>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" onClick={() => setLocation("/admin")} data-testid="button-cancel">Cancel</Button>
            <Button onClick={handleSave} disabled={createQuizMutation.isPending} data-testid="button-save">
              {createQuizMutation.isPending ? "Saving..." : "Save Quiz"}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Quiz Details</CardTitle>
            <CardDescription>Set up basic information for your quiz</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Quiz Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Mathematics Basics"
                  value={quizData.title}
                  onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                  data-testid="input-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                  value={quizData.category}
                  onChange={(e) => setQuizData({ ...quizData, category: e.target.value })}
                  data-testid="select-category"
                >
                  <option value="Math">Math</option>
                  <option value="Science">Science</option>
                  <option value="History">History</option>
                  <option value="Language">Language</option>
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <select
                  id="difficulty"
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2"
                  value={quizData.difficulty}
                  onChange={(e) => setQuizData({ ...quizData, difficulty: e.target.value })}
                  data-testid="select-difficulty"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeLimit">Time Per Question (seconds)</Label>
                <Input
                  id="timeLimit"
                  type="number"
                  value={quizData.timePerQuestion}
                  onChange={(e) => setQuizData({ ...quizData, timePerQuestion: parseInt(e.target.value) })}
                  data-testid="input-time-limit"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {questions.map((question, qIndex) => (
            <Card key={question.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />
                    <CardTitle className="text-lg">Question {qIndex + 1}</CardTitle>
                  </div>
                  {questions.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeQuestion(question.id)}
                      data-testid={`button-remove-question-${qIndex}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Question Text</Label>
                  <Textarea
                    placeholder="Enter your question here..."
                    value={question.text}
                    onChange={(e) => updateQuestion(question.id, "text", e.target.value)}
                    data-testid={`input-question-${qIndex}`}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Answer Options</Label>
                  {question.options.map((option, optIndex) => (
                    <div key={optIndex} className="flex gap-2 items-center">
                      <input
                        type="radio"
                        name={`correct-${question.id}`}
                        checked={question.correctAnswer === optIndex}
                        onChange={() => updateQuestion(question.id, "correctAnswer", optIndex)}
                        className="flex-shrink-0"
                        data-testid={`radio-correct-${qIndex}-${optIndex}`}
                      />
                      <Input
                        placeholder={`Option ${optIndex + 1}`}
                        value={option}
                        onChange={(e) => updateOption(question.id, optIndex, e.target.value)}
                        data-testid={`input-option-${qIndex}-${optIndex}`}
                      />
                    </div>
                  ))}
                  <p className="text-xs text-muted-foreground">Select the radio button next to the correct answer</p>
                </div>

                <div className="space-y-2">
                  <Label>Explanation (Optional)</Label>
                  <Textarea
                    placeholder="Explain why this is the correct answer..."
                    value={question.explanation}
                    onChange={(e) => updateQuestion(question.id, "explanation", e.target.value)}
                    data-testid={`input-explanation-${qIndex}`}
                  />
                </div>
              </CardContent>
            </Card>
          ))}

          <Button
            variant="outline"
            className="w-full"
            onClick={addQuestion}
            data-testid="button-add-question"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Question
          </Button>
        </div>
      </div>
    </div>
  );
}
