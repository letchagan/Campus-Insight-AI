import { GoogleGenerativeAI } from "@google/generative-ai";
import { AnswerScript } from "@shared/schema";

// Initialize Gemini
// We'll lazily initialize or specific call time to avoid errors if env not set immediately
const getModel = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not set");
    }
    const genAI = new GoogleGenerativeAI(apiKey);
    return genAI.getGenerativeModel({ model: "gemini-pro" });
};

export interface AnalysisResult {
    fairnessScore: number;
    biasRisk: "Low" | "Medium" | "High";
    similarAnswerPairs: {
        id1: number;
        id2: number;
        similarity: number;
        markDiff: number;
    }[];
    explanation: string;
}

export async function analyzeFairness(answers: AnswerScript[]): Promise<AnalysisResult> {
    try {
        const model = getModel();

        // Group answers by question
        const questions: Record<string, AnswerScript[]> = {};
        for (const ans of answers) {
            if (!questions[ans.questionId]) {
                questions[ans.questionId] = [];
            }
            questions[ans.questionId].push(ans);
        }

        // Construct the prompt
        let promptData = "Analyze the fairness of grading for the following student answers.\n";
        promptData += "For each question, identify pairs of answers that are semantically similar but have received significantly different marks.\n\n";

        for (const [qid, ansList] of Object.entries(questions)) {
            promptData += `Question ID: ${qid}\n`;
            for (const ans of ansList) {
                promptData += `- Answer ID: ${ans.id}, Marks: ${ans.marks}, Text: "${ans.answerText}"\n`;
            }
            promptData += "\n";
        }

        const prompt = `
      ${promptData}

      You are an impartial academic auditor. Your task is to detect grading bias.
      1. Compare answers within the same Question ID.
      2. Find pairs where the semantic meaning is very similar (similarity > 0.7 on a scale of 0-1) but the marks differ by more than 2 points (assuming distinct grading scale).
      3. Calculate a "fairnessScore" from 0 to 100 (100 being perfectly fair).
      4. Assign a "biasRisk" of "Low", "Medium", or "High".
      5. Provide a brief explanation of the findings.

      Output strictly valid JSON in the following format:
      {
        "similarAnswerPairs": [
          { "id1": number, "id2": number, "similarity": number, "markDiff": number }
        ],
        "fairnessScore": number,
        "biasRisk": "Low" | "Medium" | "High",
        "explanation": "string"
      }
      Do not include markdown code blocks. Just the JSON.
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up potential markdown code blocks if Gemini ignores instruction
        const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();

        const analysis = JSON.parse(cleanText) as AnalysisResult;
        return analysis;

    } catch (error) {
        console.error("Gemini Analysis Failed:", error);
        // Fallback to a safe default or re-throw
        // Depending on requirements, we might want to return a dummy result or fail.
        // Given the user wants "real" working project, we should try to fail gracefully or fallback if key is missing.
        // However, if the KEY is missing, we can't do much. 
        throw error;
    }
}
