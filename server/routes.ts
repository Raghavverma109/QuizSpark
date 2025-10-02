import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { insertQuizSchema, insertQuestionSchema, insertQuizResultSchema } from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Middleware to check authentication
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).send("Unauthorized");
    }
    next();
  };

  // Middleware to check admin/educator role
  const requireEducator = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated() || req.user.role !== "educator") {
      return res.status(403).send("Forbidden");
    }
    next();
  };

  // Quiz Management Routes
  app.post("/api/quizzes", requireEducator, async (req, res) => {
    try {
      const quizData = insertQuizSchema.parse({
        ...req.body,
        creatorId: req.user!.id,
      });
      const quiz = await storage.createQuiz(quizData);
      res.status(201).json(quiz);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  app.get("/api/quizzes", requireAuth, async (req, res) => {
    try {
      const { category, difficulty, status } = req.query;
      const quizzes = await storage.getAllQuizzes({
        category: category as string,
        difficulty: difficulty as string,
        status: status as string || "published",
      });
      res.json(quizzes);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  app.get("/api/quizzes/:id", requireAuth, async (req, res) => {
    try {
      const quiz = await storage.getQuiz(req.params.id);
      if (!quiz) {
        return res.status(404).send("Quiz not found");
      }
      const questions = await storage.getQuestionsByQuizId(quiz.id);
      res.json({ ...quiz, questions });
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  app.put("/api/quizzes/:id", requireEducator, async (req, res) => {
    try {
      const quiz = await storage.updateQuiz(req.params.id, req.body);
      if (!quiz) {
        return res.status(404).send("Quiz not found");
      }
      res.json(quiz);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  app.delete("/api/quizzes/:id", requireEducator, async (req, res) => {
    try {
      await storage.deleteQuestionsByQuizId(req.params.id);
      const deleted = await storage.deleteQuiz(req.params.id);
      if (!deleted) {
        return res.status(404).send("Quiz not found");
      }
      res.sendStatus(204);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Question Routes
  app.post("/api/quizzes/:quizId/questions", requireEducator, async (req, res) => {
    try {
      const questionData = insertQuestionSchema.parse({
        ...req.body,
        quizId: req.params.quizId,
      });
      const question = await storage.createQuestion(questionData);
      res.status(201).json(question);
    } catch (error: any) {
      res.status(400).send(error.message);
    }
  });

  // AI Quiz Generation
  app.post("/api/generate-quiz", requireEducator, async (req, res) => {
    try {
      const { topic, content, numQuestions, difficulty } = req.body;

      const prompt = content
        ? `Generate ${numQuestions} multiple choice quiz questions about the following content. Each question should have 4 options and indicate which is correct. Also provide a brief explanation for each answer. Difficulty: ${difficulty}\n\nContent: ${content}`
        : `Generate ${numQuestions} multiple choice quiz questions about: ${topic}. Each question should have 4 options and indicate which is correct. Also provide a brief explanation for each answer. Difficulty: ${difficulty}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a helpful quiz generator. Generate quiz questions in JSON format with this structure: { \"questions\": [{ \"text\": \"question text\", \"options\": [\"option1\", \"option2\", \"option3\", \"option4\"], \"correctAnswer\": 0, \"explanation\": \"explanation text\" }] }",
          },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(completion.choices[0].message.content || "{}");
      res.json(result);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Quiz Taking Routes
  app.post("/api/quizzes/:id/submit", requireAuth, async (req, res) => {
    try {
      const { answers, timeTaken } = req.body;
      const quiz = await storage.getQuiz(req.params.id);
      
      if (!quiz) {
        return res.status(404).send("Quiz not found");
      }

      const questions = await storage.getQuestionsByQuizId(quiz.id);
      let score = 0;
      
      questions.forEach((q, idx) => {
        if (answers[idx] === q.correctAnswer) {
          score++;
        }
      });

      const result = await storage.createQuizResult({
        userId: req.user!.id,
        quizId: quiz.id,
        score,
        totalQuestions: questions.length,
        answers,
        timeTaken,
      });

      res.json({ result, questions });
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Leaderboard Routes
  app.get("/api/leaderboard", requireAuth, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // User Stats
  app.get("/api/user/stats", requireAuth, async (req, res) => {
    try {
      const results = await storage.getResultsByUserId(req.user!.id);
      const stats = {
        quizzesTaken: results.length,
        totalScore: results.reduce((sum, r) => sum + r.score, 0),
        avgScore: results.length > 0 
          ? Math.round(results.reduce((sum, r) => sum + (r.score / r.totalQuestions * 100), 0) / results.length)
          : 0,
      };
      res.json(stats);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
