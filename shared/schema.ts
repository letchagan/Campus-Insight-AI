import { pgTable, text, serial, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const answerScripts = pgTable("answer_scripts", {
  id: serial("id").primaryKey(),
  subject: text("subject").notNull(),
  questionId: text("question_id").notNull(),
  marks: integer("marks").notNull(),
  answerText: text("answer_text").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const evaluationReports = pgTable("evaluation_reports", {
  id: serial("id").primaryKey(),
  subject: text("subject").notNull(),
  fairnessScore: integer("fairness_score").notNull(),
  biasRisk: text("bias_risk").notNull(), // Low, Medium, High
  details: jsonb("details").$type<{
    similarAnswerPairs: {
      id1: number;
      id2: number;
      similarity: number;
      markDiff: number;
    }[];
    averageMarks: number;
    explanation: string;
  }>().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAnswerScriptSchema = createInsertSchema(answerScripts).omit({ 
  id: true, 
  createdAt: true 
});

export const insertEvaluationReportSchema = createInsertSchema(evaluationReports).omit({ 
  id: true, 
  createdAt: true 
});

export type AnswerScript = typeof answerScripts.$inferSelect;
export type InsertAnswerScript = z.infer<typeof insertAnswerScriptSchema>;
export type EvaluationReport = typeof evaluationReports.$inferSelect;
export type InsertEvaluationReport = z.infer<typeof insertEvaluationReportSchema>;
