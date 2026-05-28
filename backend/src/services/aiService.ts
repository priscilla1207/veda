import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface GenerationInput {
  title: string;
  subject: string;
  questionTypes: string[];
  numberOfQuestions: number;
  totalMarks: number;
  difficulty: string;
  additionalInstructions?: string;
  fileContent?: string;
}

export interface ParsedQuestion {
  id: string;
  text: string;
  difficulty: "easy" | "medium" | "hard";
  marks: number;
  type: "mcq" | "short" | "long" | "true_false";
  options?: string[];
  answer?: string;
}

export interface ParsedSection {
  id: string;
  title: string;
  instruction: string;
  questions: ParsedQuestion[];
  totalMarks: number;
}

export interface ParsedPaper {
  title: string;
  subject: string;
  totalMarks: number;
  duration: string;
  sections: ParsedSection[];
  generatedAt: Date;
}

function buildPrompt(input: GenerationInput): string {
  const typeMap: Record<string, string> = {
    mcq: "Multiple Choice Questions (MCQ)",
    short: "Short Answer Questions",
    long: "Long Answer / Essay Questions",
    true_false: "True/False Questions",
  };

  const typeLabels = input.questionTypes.map((t) => typeMap[t] || t).join(", ");

  const difficultyGuide =
    input.difficulty === "mixed"
      ? "Mix difficulties: roughly 40% easy, 40% medium, 20% hard"
      : `All questions should be ${input.difficulty} difficulty`;

  const contextSection = input.fileContent
    ? `\nReference Material:\n"""\n${input.fileContent.slice(0, 3000)}\n"""\nBase questions on this material where relevant.`
    : "";

  return `You are an expert educator creating a structured exam paper.

Assignment: ${input.title}
Subject: ${input.subject}
Total Questions: ${input.numberOfQuestions}
Total Marks: ${input.totalMarks}
Question Types: ${typeLabels}
Difficulty: ${difficultyGuide}
${input.additionalInstructions ? `Special Instructions: ${input.additionalInstructions}` : ""}
${contextSection}

Generate a complete question paper. Organize questions into logical sections (Section A, B, C etc.) based on question type or topic.

Respond ONLY with valid JSON in this exact structure:
{
  "title": "string",
  "subject": "string", 
  "totalMarks": number,
  "duration": "string (e.g. '2 Hours')",
  "sections": [
    {
      "id": "section-a",
      "title": "Section A",
      "instruction": "Attempt all questions",
      "totalMarks": number,
      "questions": [
        {
          "id": "q1",
          "text": "Question text here",
          "difficulty": "easy|medium|hard",
          "marks": number,
          "type": "mcq|short|long|true_false",
          "options": ["A. option1", "B. option2", "C. option3", "D. option4"],
          "answer": "correct answer (optional)"
        }
      ]
    }
  ]
}

Rules:
- options field only for mcq and true_false types
- Marks per question must sum to totalMarks
- Each section must have at least 1 question
- Question text must be complete and clear
- Do not include any text outside the JSON`;
}

export async function generateAssessment(input: GenerationInput): Promise<ParsedPaper> {
  const prompt = buildPrompt(input);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are an expert educator. Always respond with valid JSON only, no markdown, no explanation.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 4000,
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) throw new Error("Empty response from AI");

  const parsed = JSON.parse(raw);
  return validateAndNormalize(parsed, input);
}

function validateAndNormalize(raw: Record<string, unknown>, input: GenerationInput): ParsedPaper {
  if (!raw.sections || !Array.isArray(raw.sections)) {
    throw new Error("Invalid AI response: missing sections");
  }

  const sections: ParsedSection[] = (raw.sections as Record<string, unknown>[]).map((sec, si) => {
    const questions: ParsedQuestion[] = ((sec.questions as Record<string, unknown>[]) || []).map((q, qi) => ({
      id: (q.id as string) || `q${si + 1}-${qi + 1}`,
      text: (q.text as string) || "",
      difficulty: (["easy", "medium", "hard"].includes(q.difficulty as string)
        ? q.difficulty
        : "medium") as "easy" | "medium" | "hard",
      marks: typeof q.marks === "number" ? q.marks : 1,
      type: (["mcq", "short", "long", "true_false"].includes(q.type as string)
        ? q.type
        : "short") as "mcq" | "short" | "long" | "true_false",
      options: Array.isArray(q.options) ? (q.options as string[]) : undefined,
      answer: q.answer as string | undefined,
    }));

    return {
      id: (sec.id as string) || `section-${si + 1}`,
      title: (sec.title as string) || `Section ${String.fromCharCode(65 + si)}`,
      instruction: (sec.instruction as string) || "Attempt all questions",
      questions,
      totalMarks: questions.reduce((sum, q) => sum + q.marks, 0),
    };
  });

  return {
    title: (raw.title as string) || input.title,
    subject: (raw.subject as string) || input.subject,
    totalMarks: (raw.totalMarks as number) || input.totalMarks,
    duration: (raw.duration as string) || "2 Hours",
    sections,
    generatedAt: new Date(),
  };
}
