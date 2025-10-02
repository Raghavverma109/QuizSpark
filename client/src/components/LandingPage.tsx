import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Brain, Trophy, Zap, Users, CheckCircle, ArrowRight } from "lucide-react";
import heroImage from "@assets/generated_images/Students_learning_with_technology_3114d1c9.png";
import { ThemeToggle } from "./ThemeToggle";

export function LandingPage() {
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
            <Link href="/login">
              <Button variant="ghost" data-testid="button-login">Login</Button>
            </Link>
            <Link href="/signup">
              <Button data-testid="button-signup">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative h-[600px] overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={heroImage} 
            alt="Students learning" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
        </div>
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl text-white">
            <h2 className="text-5xl font-bold mb-6">Master Any Subject with Interactive Quizzes</h2>
            <p className="text-xl mb-8 text-white/90">
              AI-powered learning platform with instant feedback, gamification, and adaptive difficulty. Perfect for students and educators.
            </p>
            <div className="flex gap-4">
              <Link href="/signup">
                <Button size="lg" variant="default" className="bg-primary text-primary-foreground" data-testid="button-hero-start">
                  Start Learning Free <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="bg-background/20 backdrop-blur-sm border-white/30 text-white hover:bg-background/30" data-testid="button-hero-demo">
                View Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">Why Choose QuizMaster?</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 hover-elevate">
              <Zap className="h-12 w-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">Instant Feedback</h4>
              <p className="text-muted-foreground">Get immediate results with detailed explanations for every question.</p>
            </Card>
            <Card className="p-6 hover-elevate">
              <Brain className="h-12 w-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">AI-Powered</h4>
              <p className="text-muted-foreground">Generate quiz questions automatically from any topic or paragraph.</p>
            </Card>
            <Card className="p-6 hover-elevate">
              <Trophy className="h-12 w-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">Gamification</h4>
              <p className="text-muted-foreground">Compete on leaderboards and earn achievements as you learn.</p>
            </Card>
            <Card className="p-6 hover-elevate">
              <Users className="h-12 w-12 text-primary mb-4" />
              <h4 className="text-xl font-semibold mb-2">For Everyone</h4>
              <p className="text-muted-foreground">Perfect for students, educators, and lifelong learners.</p>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-3xl font-bold text-center mb-12">How It Works</h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">1</div>
                <div>
                  <h4 className="text-xl font-semibold mb-2">Choose Your Quiz</h4>
                  <p className="text-muted-foreground">Select from various categories and difficulty levels.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">2</div>
                <div>
                  <h4 className="text-xl font-semibold mb-2">Answer Questions</h4>
                  <p className="text-muted-foreground">Test your knowledge with timed, randomized questions.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">3</div>
                <div>
                  <h4 className="text-xl font-semibold mb-2">Get Instant Results</h4>
                  <p className="text-muted-foreground">See your score, review answers, and track your progress.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-6">Ready to Start Learning?</h3>
          <p className="text-xl mb-8 text-primary-foreground/90">Join thousands of students improving their knowledge every day.</p>
          <Link href="/signup">
            <Button size="lg" variant="secondary" data-testid="button-cta-signup">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
