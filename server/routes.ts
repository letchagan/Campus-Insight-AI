import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertAnswerScriptSchema } from "@shared/schema";

// Simple Levenshtein distance for similarity (Mock NLP)
function calculateSimilarity(str1: string, str2: string): number {
  const track = Array(str2.length + 1).fill(null).map(() =>
    Array(str1.length + 1).fill(null));
  for (let i = 0; i <= str1.length; i += 1) { track[0][i] = i; }
  for (let j = 0; j <= str2.length; j += 1) { track[j][0] = j; }
  for (let j = 1; j <= str2.length; j += 1) {
    for (let i = 1; i <= str1.length; i += 1) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      track[j][i] = Math.min(
        track[j][i - 1] + 1, // deletion
        track[j - 1][i] + 1, // insertion
        track[j - 1][i - 1] + indicator // substitution
      );
    }
  }
  const distance = track[str2.length][str1.length];
  const maxLength = Math.max(str1.length, str2.length);
  return maxLength === 0 ? 1 : 1 - distance / maxLength;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Answer Scripts Routes
  app.post(api.answers.create.path, async (req, res) => {
    try {
      const input = api.answers.create.input.parse(req.body);
      const answer = await storage.createAnswerScript(input);
      res.status(201).json(answer);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.answers.createBulk.path, async (req, res) => {
    try {
      const input = api.answers.createBulk.input.parse(req.body);
      const answers = await storage.createAnswerScriptsBulk(input);
      res.status(201).json(answers);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.answers.list.path, async (req, res) => {
    const subject = req.query.subject as string | undefined;
    const answers = await storage.getAnswerScriptsBySubject(subject);
    res.json(answers);
  });

  // Reports Routes
  app.get(api.reports.list.path, async (req, res) => {
    const reports = await storage.getEvaluationReports();
    res.json(reports);
  });

  app.get(api.reports.get.path, async (req, res) => {
    const report = await storage.getEvaluationReport(Number(req.params.id));
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    res.json(report);
  });

  app.post(api.reports.generate.path, async (req, res) => {
    try {
      const { subject } = api.reports.generate.input.parse(req.body);
      const answers = await storage.getAnswerScriptsBySubject(subject);
      
      if (answers.length === 0) {
        return res.status(400).json({ message: "No answers found for this subject" });
      }

      // 1. Analysis Logic (Mock NLP)
      const similarAnswerPairs: { id1: number; id2: number; similarity: number; markDiff: number }[] = [];
      const questions = [...new Set(answers.map(a => a.questionId))];
      
      let totalMarks = 0;

      for (const qId of questions) {
        const qAnswers = answers.filter(a => a.questionId === qId);
        for (let i = 0; i < qAnswers.length; i++) {
          totalMarks += qAnswers[i].marks;
          for (let j = i + 1; j < qAnswers.length; j++) {
            const a1 = qAnswers[i];
            const a2 = qAnswers[j];
            const similarity = calculateSimilarity(a1.answerText, a2.answerText);
            const markDiff = Math.abs(a1.marks - a2.marks);

            // Flag suspicious pairs: High similarity (>0.7) but mark difference > 2
            if (similarity > 0.7 && markDiff > 2) {
              similarAnswerPairs.push({
                id1: a1.id,
                id2: a2.id,
                similarity: Number(similarity.toFixed(2)),
                markDiff
              });
            }
          }
        }
      }

      const averageMarks = Number((totalMarks / answers.length).toFixed(2));
      
      // Calculate Fairness Score (100 - penalties)
      // Penalty for each suspicious pair
      let fairnessScore = 100 - (similarAnswerPairs.length * 5);
      if (fairnessScore < 0) fairnessScore = 0;

      // Determine Risk Level
      let biasRisk = "Low";
      if (fairnessScore < 50) biasRisk = "High";
      else if (fairnessScore < 80) biasRisk = "Medium";

      // Explanation
      const explanation = `Analyzed ${answers.length} answer scripts. Found ${similarAnswerPairs.length} pairs of answers with high textual similarity but significant mark discrepancies. Average marks for subject: ${averageMarks}.`;

      // 2. Save Report
      const report = await storage.createEvaluationReport({
        subject,
        fairnessScore,
        biasRisk,
        details: {
          similarAnswerPairs,
          averageMarks,
          explanation
        }
      });

      res.status(201).json(report);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  return httpServer;
}

// Seed function for "Sample Data Mode"
async function seedData() {
  const existing = await storage.getAnswerScriptsBySubject();
  if (existing.length === 0) {
    console.log("Seeding sample data...");
    
    // Sample 1: Data Structures - Fairly graded
    const dsAnswers = [
      { subject: "Data Structures", questionId: "Q1", marks: 10, answerText: "A stack is a linear data structure that follows the LIFO (Last In First Out) principle." },
      { subject: "Data Structures", questionId: "Q1", marks: 10, answerText: "Stack data structure works on Last In First Out (LIFO) order." },
      { subject: "Data Structures", questionId: "Q1", marks: 5, answerText: "Stack uses FIFO principle." }, // Wrong
    ];

    // Sample 2: Algorithms - Bias/Inconsistency
    const algoAnswers = [
      { subject: "Algorithms", questionId: "Q2", marks: 10, answerText: "Binary search works on sorted arrays by dividing the search interval in half." },
      { subject: "Algorithms", questionId: "Q2", marks: 4, answerText: "Binary search divides the interval in half and works on sorted arrays." }, // Similar but low marks!
      { subject: "Algorithms", questionId: "Q2", marks: 9, answerText: "It is an efficient algorithm for finding an item from a sorted list of items." },
    ];

    await storage.createAnswerScriptsBulk([...dsAnswers, ...algoAnswers]);
    
    // Generate reports for them
    // Note: In real app, we'd call the logic function directly, but here we can just rely on user generating it or leave it blank. 
    // Actually, let's just seed answers so the user can click "Generate" on the dashboard.
  }
}

// Call seed in a setTimeout to ensure DB is ready, or export it and call in index.ts
// For this template, we usually just call it here or let it run.
setTimeout(seedData, 1000);
