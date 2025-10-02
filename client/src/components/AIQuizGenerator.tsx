import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Brain, Sparkles, CheckCircle, Edit, Trash2 } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

//todo: remove mock functionality
const mockGeneratedQuestions = [
  {
    id: 1,
    text: "What is the primary function of chlorophyll in photosynthesis?",
    options: [
      "To absorb water",
      "To capture light energy",
      "To release oxygen",
      "To store glucose"
    ],
    correctAnswer: 1,
    explanation: "Chlorophyll is the pigment that captures light energy, which is essential for photosynthesis."
  },
  {
    id: 2,
    text: "Which of the following is NOT a product of photosynthesis?",
    options: [
      "Glucose",
      "Oxygen",
      "Carbon dioxide",
      "Water (as a byproduct in some stages)"
    ],
    correctAnswer: 2,
    explanation: "Carbon dioxide is a reactant, not a product. Photosynthesis converts CO2 and water into glucose and oxygen."
  },
  {
    id: 3,
    text: "Where does photosynthesis primarily occur in plant cells?",
    options: [
      "Mitochondria",
      "Nucleus",
      "Chloroplasts",
      "Cell membrane"
    ],
    correctAnswer: 2,
    explanation: "Chloroplasts contain chlorophyll and are the site of photosynthesis."
  }
];

export function AIQuizGenerator() {
  const [inputText, setInputText] = useState("");
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState("Medium");
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [questions, setQuestions] = useState(mockGeneratedQuestions);

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
      console.log("Generated questions for:", { topic, inputText, numQuestions, difficulty });
    }, 2000);
  };

  const handleApprove = (id: number) => {
    console.log("Approved question:", id);
  };

  const handleEdit = (id: number) => {
    console.log("Edit question:", id);
  };

  const handleDelete = (id: number) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handlePublish = () => {
    console.log("Publishing quiz with questions:", questions);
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
            <Button variant="ghost" data-testid="button-back">Back to Dashboard</Button>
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

              <Button
                className="w-full"
                onClick={handleGenerate}
                disabled={generating || (!topic && !inputText)}
                data-testid="button-generate"
              >
                {generating ? (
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
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Generated Questions</CardTitle>
                    <CardDescription>Review and edit questions before publishing</CardDescription>
                  </div>
                  <Button onClick={handlePublish} data-testid="button-publish">
                    Publish Quiz
                  </Button>
                </div>
              </CardHeader>
            </Card>

            {questions.map((question, index) => (
              <Card key={question.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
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
                        onClick={() => handleEdit(question.id)}
                        data-testid={`button-edit-${question.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(question.id)}
                        data-testid={`button-delete-${question.id}`}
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

                  <Card className="bg-muted">
                    <CardContent className="pt-4">
                      <p className="text-sm font-medium mb-1">Explanation:</p>
                      <p className="text-sm text-muted-foreground">{question.explanation}</p>
                    </CardContent>
                  </Card>

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleApprove(question.id)}
                    data-testid={`button-approve-${question.id}`}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve Question
                  </Button>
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
                data-testid="button-publish-final"
              >
                Publish Quiz
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
