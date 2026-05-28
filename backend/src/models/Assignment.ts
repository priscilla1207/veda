import mongoose, { Schema, Document } from "mongoose";

export interface IQuestion {
  id: string;
  text: string;
  difficulty: "easy" | "medium" | "hard";
  marks: number;
  type: "mcq" | "short" | "long" | "true_false";
  options?: string[];
  answer?: string;
}

export interface ISection {
  id: string;
  title: string;
  instruction: string;
  questions: IQuestion[];
  totalMarks: number;
}

export interface IGeneratedPaper {
  title: string;
  subject: string;
  totalMarks: number;
  duration: string;
  sections: ISection[];
  generatedAt: Date;
}

export interface IAssignment extends Document {
  title: string;
  subject: string;
  dueDate: Date;
  questionTypes: string[];
  numberOfQuestions: number;
  totalMarks: number;
  difficulty: "easy" | "medium" | "hard" | "mixed";
  additionalInstructions?: string;
  fileContent?: string;
  status: "pending" | "processing" | "completed" | "failed";
  jobId?: string;
  generatedPaper?: IGeneratedPaper;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>({
  id: String,
  text: String,
  difficulty: { type: String, enum: ["easy", "medium", "hard"] },
  marks: Number,
  type: { type: String, enum: ["mcq", "short", "long", "true_false"] },
  options: [String],
  answer: String,
});

const SectionSchema = new Schema<ISection>({
  id: String,
  title: String,
  instruction: String,
  questions: [QuestionSchema],
  totalMarks: Number,
});

const GeneratedPaperSchema = new Schema<IGeneratedPaper>({
  title: String,
  subject: String,
  totalMarks: Number,
  duration: String,
  sections: [SectionSchema],
  generatedAt: Date,
});

const AssignmentSchema = new Schema<IAssignment>(
  {
    title: { type: String, required: true },
    subject: { type: String, required: true },
    dueDate: { type: Date, required: true },
    questionTypes: [{ type: String }],
    numberOfQuestions: { type: Number, required: true, min: 1 },
    totalMarks: { type: Number, required: true, min: 1 },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard", "mixed"],
      default: "mixed",
    },
    additionalInstructions: String,
    fileContent: String,
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    jobId: String,
    generatedPaper: GeneratedPaperSchema,
    errorMessage: String,
  },
  { timestamps: true }
);

export default mongoose.model<IAssignment>("Assignment", AssignmentSchema);
