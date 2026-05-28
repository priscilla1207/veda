"use client";
import { useState } from "react";
import { GeneratedPaper } from "@/types";
import { DifficultyBadge } from "./DifficultyBadge";
import { format } from "date-fns";

interface Props {
  paper: GeneratedPaper;
  assignmentTitle: string;
  dueDate: string;
}

export function QuestionPaper({ paper, assignmentTitle, dueDate }: Props) {
  const [studentName, setStudentName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [section, setSection] = useState("");

  return (
    <div id="question-paper" className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-8 py-6 text-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight">{paper.title || assignmentTitle}</h1>
          <p className="text-primary-100 mt-1 text-sm">{paper.subject}</p>
          <div className="flex items-center justify-center gap-6 mt-3 text-sm text-primary-100">
            <span>Total Marks: <strong className="text-white">{paper.totalMarks}</strong></span>
            <span className="w-px h-4 bg-primary-400" />
            <span>Duration: <strong className="text-white">{paper.duration}</strong></span>
            <span className="w-px h-4 bg-primary-400" />
            <span>Due: <strong className="text-white">{format(new Date(dueDate), "dd MMM yyyy")}</strong></span>
          </div>
        </div>
      </div>

      {/* Student Info */}
      <div className="px-8 py-5 border-b border-gray-100 bg-gray-50">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Student Name</label>
            <input
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full border-b-2 border-gray-300 focus:border-primary-500 bg-transparent py-1 text-sm outline-none transition-colors"
              placeholder="Enter your name"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Roll Number</label>
            <input
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              className="w-full border-b-2 border-gray-300 focus:border-primary-500 bg-transparent py-1 text-sm outline-none transition-colors"
              placeholder="Enter roll number"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Section</label>
            <input
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="w-full border-b-2 border-gray-300 focus:border-primary-500 bg-transparent py-1 text-sm outline-none transition-colors"
              placeholder="e.g. A, B, C"
            />
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="px-8 py-6 space-y-8">
        {paper.sections.map((sec) => (
          <div key={sec.id}>
            {/* Section Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">{sec.title}</h2>
                <p className="text-sm text-gray-500 mt-0.5">{sec.instruction}</p>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-gray-700">{sec.totalMarks} marks</span>
              </div>
            </div>

            <div className="h-px bg-gray-100 mb-5" />

            {/* Questions */}
            <div className="space-y-5">
              {sec.questions.map((q, qi) => (
                <div key={q.id} className="flex gap-4">
                  <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary-50 border border-primary-100 flex items-center justify-center">
                    <span className="text-xs font-semibold text-primary-700">{qi + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm text-gray-800 leading-relaxed flex-1">{q.text}</p>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <DifficultyBadge difficulty={q.difficulty} />
                        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                          {q.marks}m
                        </span>
                      </div>
                    </div>

                    {/* MCQ Options */}
                    {q.options && q.options.length > 0 && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {q.options.map((opt, oi) => (
                          <div
                            key={oi}
                            className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-1.5"
                          >
                            <span className="w-5 h-5 rounded-full border border-gray-300 flex-shrink-0" />
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Answer space for non-MCQ */}
                    {q.type !== "mcq" && q.type !== "true_false" && (
                      <div
                        className={`mt-3 border border-dashed border-gray-200 rounded-lg bg-gray-50 ${
                          q.type === "long" ? "h-24" : "h-12"
                        }`}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-8 py-4 border-t border-gray-100 bg-gray-50 text-center">
        <p className="text-xs text-gray-400">
          Generated by VedaAI on {format(new Date(paper.generatedAt), "dd MMM yyyy, HH:mm")}
        </p>
      </div>
    </div>
  );
}
