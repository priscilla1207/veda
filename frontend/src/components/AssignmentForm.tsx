"use client";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { Upload, X, FileText, ChevronDown } from "lucide-react";
import { useAssignmentStore } from "@/store/assignmentStore";
import { AssignmentFormData, QuestionType, Difficulty } from "@/types";
import clsx from "clsx";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  subject: z.string().min(1, "Subject is required"),
  dueDate: z.string().min(1, "Due date is required"),
  questionTypes: z.array(z.string()).min(1, "Select at least one question type"),
  numberOfQuestions: z.coerce.number().min(1, "Must be at least 1").max(50, "Max 50 questions"),
  totalMarks: z.coerce.number().min(1, "Must be at least 1").max(500, "Max 500 marks"),
  difficulty: z.enum(["easy", "medium", "hard", "mixed"]),
  additionalInstructions: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const QUESTION_TYPES: { value: QuestionType; label: string; desc: string }[] = [
  { value: "mcq", label: "MCQ", desc: "Multiple choice" },
  { value: "short", label: "Short Answer", desc: "Brief responses" },
  { value: "long", label: "Long Answer", desc: "Essay / detailed" },
  { value: "true_false", label: "True / False", desc: "Binary choice" },
];

const DIFFICULTIES: { value: Difficulty; label: string; color: string }[] = [
  { value: "easy", label: "Easy", color: "text-green-600 bg-green-50 border-green-200" },
  { value: "medium", label: "Medium", color: "text-yellow-600 bg-yellow-50 border-yellow-200" },
  { value: "hard", label: "Hard", color: "text-red-600 bg-red-50 border-red-200" },
  { value: "mixed", label: "Mixed", color: "text-purple-600 bg-purple-50 border-purple-200" },
];

export default function AssignmentForm() {
  const router = useRouter();
  const { createAssignment, isLoading } = useAssignmentStore();
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      difficulty: "mixed",
      questionTypes: ["short"],
      numberOfQuestions: 10,
      totalMarks: 50,
    },
  });

  const selectedTypes = watch("questionTypes") as QuestionType[];
  const selectedDifficulty = watch("difficulty");

  const onSubmit = async (values: FormValues) => {
    try {
      const data: AssignmentFormData = {
        ...values,
        questionTypes: values.questionTypes as QuestionType[],
        difficulty: values.difficulty as Difficulty,
        file: file || undefined,
      };
      const id = await createAssignment(data);
      toast.success("Assessment queued for generation!");
      router.push(`/result/${id}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && (f.type === "application/pdf" || f.type === "text/plain")) {
      setFile(f);
    } else {
      toast.error("Only PDF or text files are supported");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Info */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Assignment Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Assignment Title *</label>
            <input
              {...register("title")}
              className="input-field"
              placeholder="e.g. Mid-term Physics Exam"
            />
            {errors.title && <p className="error-text">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Subject *</label>
            <input
              {...register("subject")}
              className="input-field"
              placeholder="e.g. Physics, Mathematics"
            />
            {errors.subject && <p className="error-text">{errors.subject.message}</p>}
          </div>
          <div>
            <label className="label">Due Date *</label>
            <input
              {...register("dueDate")}
              type="date"
              className="input-field"
              min={new Date().toISOString().split("T")[0]}
            />
            {errors.dueDate && <p className="error-text">{errors.dueDate.message}</p>}
          </div>
          <div>
            <label className="label">Difficulty Level</label>
            <div className="relative">
              <select
                {...register("difficulty")}
                className="input-field appearance-none pr-10"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
            {selectedDifficulty && (
              <span
                className={clsx(
                  "inline-block mt-1.5 text-xs font-medium px-2 py-0.5 rounded-full border",
                  DIFFICULTIES.find((d) => d.value === selectedDifficulty)?.color
                )}
              >
                {DIFFICULTIES.find((d) => d.value === selectedDifficulty)?.label}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Question Config */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">Question Configuration</h2>

        <div className="mb-5">
          <label className="label">Question Types *</label>
          <Controller
            name="questionTypes"
            control={control}
            render={({ field }) => (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {QUESTION_TYPES.map((qt) => {
                  const selected = field.value.includes(qt.value);
                  return (
                    <button
                      key={qt.value}
                      type="button"
                      onClick={() => {
                        const next = selected
                          ? field.value.filter((v) => v !== qt.value)
                          : [...field.value, qt.value];
                        field.onChange(next);
                      }}
                      className={clsx(
                        "p-3 rounded-xl border-2 text-left transition-all duration-150",
                        selected
                          ? "border-primary-500 bg-primary-50"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      )}
                    >
                      <div className={clsx("text-sm font-medium", selected ? "text-primary-700" : "text-gray-700")}>
                        {qt.label}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">{qt.desc}</div>
                    </button>
                  );
                })}
              </div>
            )}
          />
          {errors.questionTypes && <p className="error-text">{errors.questionTypes.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Number of Questions *</label>
            <input
              {...register("numberOfQuestions")}
              type="number"
              min={1}
              max={50}
              className="input-field"
              placeholder="10"
            />
            {errors.numberOfQuestions && (
              <p className="error-text">{errors.numberOfQuestions.message}</p>
            )}
          </div>
          <div>
            <label className="label">Total Marks *</label>
            <input
              {...register("totalMarks")}
              type="number"
              min={1}
              max={500}
              className="input-field"
              placeholder="50"
            />
            {errors.totalMarks && <p className="error-text">{errors.totalMarks.message}</p>}
          </div>
        </div>
      </div>

      {/* File Upload */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Reference Material</h2>
        <p className="text-sm text-gray-500 mb-4">
          Upload a PDF or text file to base questions on specific content (optional)
        </p>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleFileDrop}
          onClick={() => fileInputRef.current?.click()}
          className={clsx(
            "border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors",
            file ? "border-primary-300 bg-primary-50" : "border-gray-200 hover:border-gray-300 bg-gray-50"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setFile(f);
            }}
          />
          {file ? (
            <div className="flex items-center justify-center gap-3">
              <FileText className="w-5 h-5 text-primary-600" />
              <span className="text-sm font-medium text-primary-700">{file.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                }}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div>
              <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                Drag & drop or <span className="text-primary-600 font-medium">browse</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">PDF or TXT, max 5MB</p>
            </div>
          )}
        </div>
      </div>

      {/* Additional Instructions */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Additional Instructions</h2>
        <p className="text-sm text-gray-500 mb-4">
          Any specific requirements for the AI to follow
        </p>
        <textarea
          {...register("additionalInstructions")}
          rows={3}
          className="input-field resize-none"
          placeholder="e.g. Focus on chapters 3-5, include real-world examples, avoid repetitive questions..."
        />
      </div>

      {/* Submit */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {selectedTypes.length > 0 && (
            <>
              {selectedTypes.length} type{selectedTypes.length > 1 ? "s" : ""} selected
            </>
          )}
        </p>
        <button type="submit" disabled={isLoading} className="btn-primary flex items-center gap-2">
          {isLoading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Creating...
            </>
          ) : (
            "Generate Assessment"
          )}
        </button>
      </div>
    </form>
  );
}
