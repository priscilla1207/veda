import "dotenv/config";
import mongoose from "mongoose";
import { Worker } from "bullmq";
import { redisConnection } from "./lib/redis";
import { generateAssessment } from "./services/aiService";
import { notifyAssignmentUpdate } from "./lib/websocket";
import Assignment from "./models/Assignment";

async function main() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/veda-ai");
  console.log("✅ Worker MongoDB connected");

  const worker = new Worker(
    "assessment-generation",
    async (job) => {
      const { assignmentId } = job.data;
      console.log(`Processing job ${job.id} for assignment ${assignmentId}`);

      const assignment = await Assignment.findById(assignmentId);
      if (!assignment) throw new Error(`Assignment ${assignmentId} not found`);

      await Assignment.findByIdAndUpdate(assignmentId, { status: "processing" });
      notifyAssignmentUpdate(assignmentId, { status: "processing", progress: 10 });

      await job.updateProgress(10);

      const paper = await generateAssessment({
        title: assignment.title,
        subject: assignment.subject,
        questionTypes: assignment.questionTypes,
        numberOfQuestions: assignment.numberOfQuestions,
        totalMarks: assignment.totalMarks,
        difficulty: assignment.difficulty,
        additionalInstructions: assignment.additionalInstructions,
        fileContent: assignment.fileContent,
      });

      await job.updateProgress(90);
      notifyAssignmentUpdate(assignmentId, { status: "processing", progress: 90 });

      await Assignment.findByIdAndUpdate(assignmentId, {
        status: "completed",
        generatedPaper: paper,
      });

      await job.updateProgress(100);
      notifyAssignmentUpdate(assignmentId, { status: "completed", progress: 100 });

      console.log(`✅ Job ${job.id} completed`);
    },
    {
      connection: redisConnection,
      concurrency: 3,
    }
  );

  worker.on("failed", async (job, err) => {
    console.error(`❌ Job ${job?.id} failed:`, err.message);
    if (job?.data?.assignmentId) {
      await Assignment.findByIdAndUpdate(job.data.assignmentId, {
        status: "failed",
        errorMessage: err.message,
      });
      notifyAssignmentUpdate(job.data.assignmentId, {
        status: "failed",
        error: err.message,
      });
    }
  });

  console.log("🚀 Worker started, waiting for jobs...");
}

main().catch(console.error);
