import AssignmentForm from "@/components/AssignmentForm";
import { Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-primary-600" />
          <span className="text-sm font-medium text-primary-600">AI-Powered</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Create Assessment</h1>
        <p className="text-gray-500 mt-2">
          Fill in the details below and let AI generate a structured question paper for you.
        </p>
      </div>
      <AssignmentForm />
    </div>
  );
}
