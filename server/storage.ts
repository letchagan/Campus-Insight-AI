import { db } from "./db";
import {
  answerScripts,
  evaluationReports,
  type InsertAnswerScript,
  type InsertEvaluationReport,
  type AnswerScript,
  type EvaluationReport
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Answer Scripts
  createAnswerScript(answer: InsertAnswerScript): Promise<AnswerScript>;
  createAnswerScriptsBulk(answers: InsertAnswerScript[]): Promise<AnswerScript[]>;
  getAnswerScriptsBySubject(subject?: string): Promise<AnswerScript[]>;

  // Evaluation Reports
  createEvaluationReport(report: InsertEvaluationReport): Promise<EvaluationReport>;
  getEvaluationReports(): Promise<EvaluationReport[]>;
  getEvaluationReport(id: number): Promise<EvaluationReport | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createAnswerScript(answer: InsertAnswerScript): Promise<AnswerScript> {
    if (!db) throw new Error("Database not initialized");
    const [result] = await db.insert(answerScripts).values(answer).returning();
    return result;
  }

  async createAnswerScriptsBulk(answers: InsertAnswerScript[]): Promise<AnswerScript[]> {
    if (!db) throw new Error("Database not initialized");
    return await db.insert(answerScripts).values(answers).returning();
  }

  async getAnswerScriptsBySubject(subject?: string): Promise<AnswerScript[]> {
    if (!db) throw new Error("Database not initialized");
    if (subject) {
      return await db.select().from(answerScripts).where(eq(answerScripts.subject, subject));
    }
    return await db.select().from(answerScripts);
  }

  async createEvaluationReport(report: InsertEvaluationReport): Promise<EvaluationReport> {
    if (!db) throw new Error("Database not initialized");
    const [result] = await db.insert(evaluationReports).values(report as any).returning();
    return result;
  }

  async getEvaluationReports(): Promise<EvaluationReport[]> {
    if (!db) throw new Error("Database not initialized");
    return await db.select().from(evaluationReports).orderBy(desc(evaluationReports.createdAt));
  }

  async getEvaluationReport(id: number): Promise<EvaluationReport | undefined> {
    if (!db) throw new Error("Database not initialized");
    const [result] = await db.select().from(evaluationReports).where(eq(evaluationReports.id, id));
    return result;
  }
}

export class MemStorage implements IStorage {
  private answers: AnswerScript[] = [];
  private reports: EvaluationReport[] = [];
  private answerId = 1;
  private reportId = 1;

  async createAnswerScript(answer: InsertAnswerScript): Promise<AnswerScript> {
    const newAnswer: AnswerScript = { ...answer, id: this.answerId++, createdAt: new Date() };
    this.answers.push(newAnswer);
    return newAnswer;
  }

  async createAnswerScriptsBulk(answers: InsertAnswerScript[]): Promise<AnswerScript[]> {
    const created = answers.map(a => ({ ...a, id: this.answerId++, createdAt: new Date() }));
    this.answers.push(...created);
    return created;
  }

  async getAnswerScriptsBySubject(subject?: string): Promise<AnswerScript[]> {
    if (subject) {
      return this.answers.filter(a => a.subject === subject);
    }
    return this.answers;
  }

  async createEvaluationReport(report: InsertEvaluationReport): Promise<EvaluationReport> {
    const newReport: EvaluationReport = {
      ...report,
      id: this.reportId++,
      createdAt: new Date(),
      // Ensure details matches the type expected
      details: report.details as any
    };
    this.reports.push(newReport);
    return newReport;
  }

  async getEvaluationReports(): Promise<EvaluationReport[]> {
    return this.reports.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getEvaluationReport(id: number): Promise<EvaluationReport | undefined> {
    return this.reports.find(r => r.id === id);
  }
}

export const storage = process.env.DATABASE_URL ? new DatabaseStorage() : new MemStorage();
