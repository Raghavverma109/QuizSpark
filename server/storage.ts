import { type User, type InsertUser, type Quiz, type InsertQuiz, type Question, type InsertQuestion, type QuizResult, type InsertQuizResult } from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  sessionStore: session.Store;

  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Quiz operations
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  getQuiz(id: string): Promise<Quiz | undefined>;
  getAllQuizzes(filters?: { category?: string; difficulty?: string; status?: string }): Promise<Quiz[]>;
  updateQuiz(id: string, updates: Partial<InsertQuiz>): Promise<Quiz | undefined>;
  deleteQuiz(id: string): Promise<boolean>;

  // Question operations
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestionsByQuizId(quizId: string): Promise<Question[]>;
  deleteQuestionsByQuizId(quizId: string): Promise<boolean>;

  // Quiz result operations
  createQuizResult(result: InsertQuizResult): Promise<QuizResult>;
  getResultsByUserId(userId: string): Promise<QuizResult[]>;
  getResultsByQuizId(quizId: string): Promise<QuizResult[]>;
  getLeaderboard(limit?: number): Promise<Array<{ userId: string; userName: string; totalScore: number; quizzesTaken: number; avgScore: number }>>;
}

export class MemStorage implements IStorage {
  sessionStore: session.Store;
  private users: Map<string, User>;
  private quizzes: Map<string, Quiz>;
  private questions: Map<string, Question>;
  private quizResults: Map<string, QuizResult>;

  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
    this.users = new Map();
    this.quizzes = new Map();
    this.questions = new Map();
    this.quizResults = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      role: insertUser.role || "student",
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async createQuiz(insertQuiz: InsertQuiz): Promise<Quiz> {
    const id = randomUUID();
    const quiz: Quiz = {
      ...insertQuiz,
      status: insertQuiz.status || "draft",
      timePerQuestion: insertQuiz.timePerQuestion || 30,
      id,
      createdAt: new Date(),
    };
    this.quizzes.set(id, quiz);
    return quiz;
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    return this.quizzes.get(id);
  }

  async getAllQuizzes(filters?: { category?: string; difficulty?: string; status?: string }): Promise<Quiz[]> {
    let quizzes = Array.from(this.quizzes.values());
    
    if (filters?.category) {
      quizzes = quizzes.filter(q => q.category === filters.category);
    }
    if (filters?.difficulty) {
      quizzes = quizzes.filter(q => q.difficulty === filters.difficulty);
    }
    if (filters?.status) {
      quizzes = quizzes.filter(q => q.status === filters.status);
    }
    
    return quizzes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateQuiz(id: string, updates: Partial<InsertQuiz>): Promise<Quiz | undefined> {
    const quiz = this.quizzes.get(id);
    if (!quiz) return undefined;
    
    const updatedQuiz = { ...quiz, ...updates };
    this.quizzes.set(id, updatedQuiz);
    return updatedQuiz;
  }

  async deleteQuiz(id: string): Promise<boolean> {
    return this.quizzes.delete(id);
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const id = randomUUID();
    const question: Question = {
      ...insertQuestion,
      explanation: insertQuestion.explanation || null,
      id,
    };
    this.questions.set(id, question);
    return question;
  }

  async getQuestionsByQuizId(quizId: string): Promise<Question[]> {
    return Array.from(this.questions.values())
      .filter(q => q.quizId === quizId)
      .sort((a, b) => a.order - b.order);
  }

  async deleteQuestionsByQuizId(quizId: string): Promise<boolean> {
    const questionsToDelete = Array.from(this.questions.values())
      .filter(q => q.quizId === quizId);
    
    questionsToDelete.forEach(q => this.questions.delete(q.id));
    return true;
  }

  async createQuizResult(insertResult: InsertQuizResult): Promise<QuizResult> {
    const id = randomUUID();
    const result: QuizResult = {
      ...insertResult,
      id,
      completedAt: new Date(),
    };
    this.quizResults.set(id, result);
    return result;
  }

  async getResultsByUserId(userId: string): Promise<QuizResult[]> {
    return Array.from(this.quizResults.values())
      .filter(r => r.userId === userId)
      .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
  }

  async getResultsByQuizId(quizId: string): Promise<QuizResult[]> {
    return Array.from(this.quizResults.values())
      .filter(r => r.quizId === quizId)
      .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
  }

  async getLeaderboard(limit: number = 100): Promise<Array<{ userId: string; userName: string; totalScore: number; quizzesTaken: number; avgScore: number }>> {
    const userStats = new Map<string, { totalScore: number; quizzesTaken: number }>();
    
    Array.from(this.quizResults.values()).forEach(result => {
      const stats = userStats.get(result.userId) || { totalScore: 0, quizzesTaken: 0 };
      const percentage = Math.round((result.score / result.totalQuestions) * 100);
      stats.totalScore += percentage;
      stats.quizzesTaken += 1;
      userStats.set(result.userId, stats);
    });

    const leaderboard = Array.from(userStats.entries()).map(([userId, stats]) => {
      const user = this.users.get(userId);
      return {
        userId,
        userName: user?.name || "Unknown",
        totalScore: stats.totalScore,
        quizzesTaken: stats.quizzesTaken,
        avgScore: Math.round(stats.totalScore / stats.quizzesTaken),
      };
    });

    return leaderboard
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, limit);
  }
}

export const storage = new MemStorage();
