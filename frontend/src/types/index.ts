export type QuestionType = "mcq" | "short" | "long" | "true_false";
export type Difficulty = "easy" | "medium" | "hard" | "mixed";
export type AssignmentStatus = "pending" | "processing" | "completed" | "failed";

export interface AssignmentFormData {
  title: string;
  subject: string;
  dueDate: string;
  questionTypes: QuestionType[];
  numberOfQuestions: number;
  totalMarks: number;
  difficulty: Difficulty;
  additionalInstructions?: string;
  file?: File;
}

export interface Question {
  id: string;
  text: string;
  difficulty: "easy" | "medium" | "hard";
  marks: number;
  type: QuestionType;
  options?: string[];
  answer?: string;
}

export interface Section {
  id: string;
  title: string;
  instruction: string;
  questions: Question[];
  totalMarks: number;
}

export interface GeneratedPaper {
  title: string;
  subject: string;
  totalMarks: number;
  duration: string;
  sections: Section[];
  generatedAt: string;
}

export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  dueDate: string;
  questionTypes: QuestionType[];
  numberOfQuestions: number;
  totalMarks: number;
  difficulty: Difficulty;
  additionalInstructions?: string;
  status: AssignmentStatus;
  jobId?: string;
  generatedPaper?: GeneratedPaper;
  errorMessage?: string;
  createdAt: string;
}
