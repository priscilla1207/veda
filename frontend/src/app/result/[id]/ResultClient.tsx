"use client";
import { useEffect, useState } from "react";
import { useAssignmentStore } from "@/store/assignmentStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import { StatusPoller } from "@/components/StatusPoller";
import { QuestionPaper } from "@/components/QuestionPaper";
import { exportToPdf } from "@/lib/exportPdf";
import toast from "react-hot-toast";
import { Download, RefreshCw, ArrowLeft, Wifi, WifiOff } from "lucide-react";
import Link from "next/link";

export default function ResultClient({ id }: { id: string }) {
  const { currentAssignment, fetchAssignment, regenerate, isLoading, wsStatus } =
    useAssignmentStore();
  const [exporting, setExporting] = useState(false);

  useWebSocket(id);

  useEffect(() => {
    fetchAssignment(id);
  }, [id]);

  const handleRegenerate = async () => {
    await regenerate(id);
    toast.success("Regenerating question paper...");
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportToPdf("question-paper", currentAssignment?.title || "assessment");
      toast.success("PDF downloaded!");
    } catch {
      toast.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  };

  const status = currentAssignment?.status;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-gray-400 hover:text-gray-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {currentAssignment?.title || "Loading..."}
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <StatusBadge status={status} />
              <span className="text-gray-300">·</span>
              {wsStatus === "connected" ? (
                <span className="flex items-center gap-1 text-xs text-green-600">
                  <Wifi className="w-3 h-3" /> Live
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <WifiOff className="w-3 h-3" /> Polling
                </span>
              )}
            </div>
          </div>
        </div>

        {status === "completed" && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleRegenerate}
              disabled={isLoading}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              Regenerate
            </button>
            <button
              onClick={handleExport}
              disabled={exporting}
              className="btn-primary flex items-center gap-2 text-sm"
            >
              <Download className="w-4 h-4" />
              {exporting ? "Exporting..." : "Download PDF"}
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      {(!status || status === "pending" || status === "processing") && (
        <GeneratingState status={status} />
      )}

      {status === "failed" && (
        <div className="card p-8 text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-red-600 text-xl">✕</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Generation Failed</h3>
          <p className="text-sm text-gray-500 mb-4">
            {currentAssignment?.errorMessage || "Something went wrong during generation."}
          </p>
          <button onClick={handleRegenerate} className="btn-primary">
            Try Again
          </button>
        </div>
      )}

      {status === "completed" && currentAssignment?.generatedPaper && (
        <QuestionPaper
          paper={currentAssignment.generatedPaper}
          assignmentTitle={currentAssignment.title}
          dueDate={currentAssignment.dueDate}
        />
      )}

      <StatusPoller assignmentId={id} />
    </div>
  );
}

function StatusBadge({ status }: { status?: string }) {
  const config: Record<string, { label: string; className: string }> = {
    pending: { label: "Queued", className: "bg-gray-100 text-gray-600" },
    processing: { label: "Generating...", className: "bg-blue-100 text-blue-700" },
    completed: { label: "Ready", className: "bg-green-100 text-green-700" },
    failed: { label: "Failed", className: "bg-red-100 text-red-700" },
  };
  const c = config[status || "pending"];
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${c.className}`}>
      {c.label}
    </span>
  );
}

function GeneratingState({ status }: { status?: string }) {
  const steps = [
    { label: "Assignment received", done: true },
    { label: "Building prompt", done: status === "processing" || status === "completed" },
    { label: "AI generating questions", done: status === "completed" },
    { label: "Structuring paper", done: status === "completed" },
  ];

  return (
    <div className="card p-10 text-center">
      <div className="w-16 h-16 mx-auto mb-5 relative">
        <div className="w-16 h-16 rounded-full border-4 border-primary-100 border-t-primary-600 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-primary-600 text-xl">✦</span>
        </div>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">
        {status === "processing" ? "AI is generating your paper..." : "Queued for generation"}
      </h3>
      <p className="text-sm text-gray-500 mb-8">This usually takes 15–30 seconds</p>

      <div className="max-w-xs mx-auto space-y-3 text-left">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center gap-3">
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                step.done ? "bg-primary-600" : "bg-gray-200"
              }`}
            >
              {step.done ? (
                <span className="text-white text-xs">✓</span>
              ) : (
                <span className="w-2 h-2 rounded-full bg-gray-400" />
              )}
            </div>
            <span className={`text-sm ${step.done ? "text-gray-900" : "text-gray-400"}`}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
