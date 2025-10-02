import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LandingPage } from "@/components/LandingPage";
import { AuthPage } from "@/components/AuthPage";
import { StudentDashboard } from "@/components/StudentDashboard";
import { QuizInterface } from "@/components/QuizInterface";
import { Leaderboard } from "@/components/Leaderboard";
import { AdminDashboard } from "@/components/AdminDashboard";
import { QuizCreator } from "@/components/QuizCreator";
import { AIQuizGenerator } from "@/components/AIQuizGenerator";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={() => <AuthPage type="login" />} />
      <Route path="/signup" component={() => <AuthPage type="signup" />} />
      <Route path="/dashboard" component={StudentDashboard} />
      <Route path="/quiz/:id" component={QuizInterface} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/create" component={QuizCreator} />
      <Route path="/admin/ai-generate" component={AIQuizGenerator} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
