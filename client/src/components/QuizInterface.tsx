import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, XCircle, Clock, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Quiz, Question } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface QuizWithQuestions extends Quiz {
  questions: Question[];
}

interface SubmitResult {
  result: {
    score: number;
    totalQuestions: number;
    percentage: number;
  };
  questions: Question[];
}

export function QuizInterface() {
  const [, params] = useRoute("/quiz/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const quizId = params?.id;

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [answers, setAnswers] = useState<number[]>([]);
  const [startTime] = useState(Date.now());

  const { data: quiz, isLoading } = useQuery<QuizWithQuestions>({
    queryKey: ["/api/quizzes", quizId],
    enabled: !!quizId,
  });

  const submitMutation = useMutation<SubmitResult, Error, { quizId: string; answers: number[]; timeTaken: number }>({
    mutationFn: async ({ quizId, answers, timeTaken }) => {
      const res = await apiRequest("POST", `/api/quizzes/${quizId}/submit`, { answers, timeTaken });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
    },
    onError: (error) => {
      toast({
        title: "Submission failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (quiz && quiz.questions[currentQuestion]) {
      setTimeLeft(quiz.timePerQuestion);
    }
  }, [currentQuestion, quiz]);

  useEffect(() => {
    if (timeLeft > 0 && !showResult && selectedAnswer === null && quiz) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && selectedAnswer === null) {
      handleNext();
    }
  }, [timeLeft, showResult, selectedAnswer, quiz]);

  if (isLoading || !quiz) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  const handleSelectAnswer = (index: number) => {
    if (selectedAnswer === null) {
      setSelectedAnswer(index);
      const newAnswers = [...answers];
      newAnswers[currentQuestion] = index;
      setAnswers(newAnswers);
    }
  };

  const handleNext = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000 / 60);
      submitMutation.mutate(
        { quizId: quiz.id, answers, timeTaken },
        {
          onSuccess: () => {
            setShowResult(true);
          }
        }
      );
    }
  };

  const getTimerColor = () => {
    const halfTime = quiz.timePerQuestion / 2;
    const quarterTime = quiz.timePerQuestion / 4;
    if (timeLeft > halfTime) return "text-success";
    if (timeLeft > quarterTime) return "text-warning";
    return "text-destructive";
  };

  if (showResult && submitMutation.data) {
    const { result, questions: questionsWithAnswers } = submitMutation.data;
    
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl mb-4">Quiz Complete!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <div className="text-6xl font-bold text-primary mb-2" data-testid="text-final-score">{result.percentage}%</div>
              <p className="text-muted-foreground">
                You got {result.score} out of {result.totalQuestions} questions correct
              </p>
            </div>

            <div className="space-y-4">
              {questionsWithAnswers.map((q, idx) => {
                const userAnswer = answers[idx];
                const isCorrect = userAnswer === q.correctAnswer;
                
                return (
                  <Card key={q.id} className={cn(
                    "border-2",
                    isCorrect ? "border-success/50" : "border-destructive/50"
                  )}>
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        {isCorrect ? (
                          <CheckCircle className="h-6 w-6 text-success flex-shrink-0 mt-1" />
                        ) : (
                          <XCircle className="h-6 w-6 text-destructive flex-shrink-0 mt-1" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium mb-2">{q.text}</p>
                          <p className="text-sm text-muted-foreground">
                            Your answer: {q.options[userAnswer] || "Not answered"}
                          </p>
                          {!isCorrect && (
                            <p className="text-sm text-success mt-1">
                              Correct answer: {q.options[q.correctAnswer]}
                            </p>
                          )}
                          {q.explanation && (
                            <p className="text-sm text-muted-foreground mt-2 italic">{q.explanation}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Button className="w-full" onClick={() => setLocation("/dashboard")} data-testid="button-finish">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">{quiz.title}</h2>
            <div className={cn("flex items-center gap-2 text-2xl font-bold", getTimerColor())}>
              <Clock className={cn("h-6 w-6", timeLeft < quiz.timePerQuestion / 4 && "animate-pulse")} />
              <span data-testid="text-timer">{timeLeft}s</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Question {currentQuestion + 1} of {quiz.questions.length}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                {currentQuestion + 1}
              </div>
              <CardTitle className="text-2xl leading-tight" data-testid="text-question">
                {question.text}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {question.options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const isCorrect = index === question.correctAnswer;
              const showCorrect = selectedAnswer !== null && isCorrect;
              const showIncorrect = selectedAnswer !== null && isSelected && !isCorrect;

              return (
                <button
                  key={index}
                  onClick={() => handleSelectAnswer(index)}
                  disabled={selectedAnswer !== null}
                  className={cn(
                    "w-full text-left p-4 rounded-lg border-2 transition-all hover-elevate",
                    isSelected && "border-primary",
                    showCorrect && "border-success bg-success/10",
                    showIncorrect && "border-destructive bg-destructive/10",
                    !isSelected && selectedAnswer === null && "border-border"
                  )}
                  data-testid={`button-option-${index}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{option}</span>
                    {showCorrect && <CheckCircle className="h-5 w-5 text-success" />}
                    {showIncorrect && <XCircle className="h-5 w-5 text-destructive" />}
                  </div>
                </button>
              );
            })}

            {selectedAnswer !== null && question.explanation && (
              <div className="pt-4">
                <Card className="bg-muted">
                  <CardContent className="pt-4">
                    <p className="text-sm font-medium mb-1">Explanation:</p>
                    <p className="text-sm text-muted-foreground">{question.explanation}</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {selectedAnswer !== null && (
              <Button 
                className="w-full mt-4" 
                onClick={handleNext}
                disabled={submitMutation.isPending}
                data-testid="button-next"
              >
                {submitMutation.isPending ? (
                  "Submitting..."
                ) : currentQuestion < quiz.questions.length - 1 ? (
                  <>Next Question <ChevronRight className="ml-2 h-4 w-4" /></>
                ) : (
                  "View Results"
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
