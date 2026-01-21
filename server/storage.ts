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
    const [result] = await db.insert(answerScripts).values(answer).returning();
    return result;
  }

  async createAnswerScriptsBulk(answers: InsertAnswerScript[]): Promise<AnswerScript[]> {
    return await db.insert(answerScripts).values(answers).returning();
  }

  async getAnswerScriptsBySubject(subject?: string): Promise<AnswerScript[]> {
    if (subject) {
      return await db.select().from(answerScripts).where(eq(answerScripts.subject, subject));
    }
    return await db.select().from(answerScripts);
  }

  async createEvaluationReport(report: InsertEvaluationReport): Promise<EvaluationReport> {
    const [result] = await db.insert(evaluationReports).values(report).returning();
    return result;
  }

  async getEvaluationReports(): Promise<EvaluationReport[]> {
    return await db.select().from(evaluationReports).orderBy(desc(evaluationReports.createdAt));
  }

  async getEvaluationReport(id: number): Promise<EvaluationReport | undefined> {
    const [result] = await db.select().from(evaluationReports).where(eq(evaluationReports.id, id));
    return result;
  }
}

export const storage = new DatabaseStorage();
