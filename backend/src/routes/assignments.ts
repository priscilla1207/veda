import { Router, Request, Response } from "express";
import multer from "multer";
import { assessmentQueue } from "../lib/queue";
import { redis } from "../lib/redis";
import Assignment from "../models/Assignment";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// POST /api/assignments - create and queue
router.post("/", upload.single("file"), async (req: Request, res: Response) => {
  try {
    const {
      title,
      subject,
      dueDate,
      questionTypes,
      numberOfQuestions,
      totalMarks,
      difficulty,
      additionalInstructions,
    } = req.body;

    // Validation
    if (!title || !subject || !dueDate || !numberOfQuestions || !totalMarks) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    if (Number(numberOfQuestions) < 1 || Number(totalMarks) < 1) {
      return res.status(400).json({ error: "numberOfQuestions and totalMarks must be positive" });
    }

    const types = Array.isArray(questionTypes)
      ? questionTypes
      : typeof questionTypes === "string"
      ? JSON.parse(questionTypes)
      : ["short"];

    let fileContent: string | undefined;
    if (req.file) {
      // Basic text extraction from buffer
      fileContent = req.file.buffer.toString("utf-8").replace(/[^\x20-\x7E\n]/g, " ").trim();
    }

    const assignment = await Assignment.create({
      title,
      subject,
      dueDate: new Date(dueDate),
      questionTypes: types,
      numberOfQuestions: Number(numberOfQuestions),
      totalMarks: Number(totalMarks),
      difficulty: difficulty || "mixed",
      additionalInstructions,
      fileContent,
      status: "pending",
    });

    const job = await assessmentQueue.add("generate", { assignmentId: assignment._id.toString() });

    await Assignment.findByIdAndUpdate(assignment._id, { jobId: job.id });

    return res.status(201).json({
      assignmentId: assignment._id,
      jobId: job.id,
      status: "pending",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/assignments/:id - get assignment with result
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const cacheKey = `assignment:${req.params.id}`;

    // Check cache for completed assignments
    const cached = await redis.get(cacheKey);
    if (cached) {
      return res.json(JSON.parse(cached));
    }

    const assignment = await Assignment.findById(req.params.id).lean();
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    // Cache completed results for 1 hour
    if (assignment.status === "completed") {
      await redis.setex(cacheKey, 3600, JSON.stringify(assignment));
    }

    return res.json(assignment);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/assignments - list all
router.get("/", async (_req: Request, res: Response) => {
  try {
    const assignments = await Assignment.find({}, "title subject status createdAt dueDate totalMarks")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    return res.json(assignments);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/assignments/:id/regenerate
router.post("/:id/regenerate", async (req: Request, res: Response) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ error: "Not found" });

    await Assignment.findByIdAndUpdate(req.params.id, {
      status: "pending",
      generatedPaper: undefined,
      errorMessage: undefined,
    });

    // Invalidate cache
    await redis.del(`assignment:${req.params.id}`);

    const job = await assessmentQueue.add("generate", { assignmentId: req.params.id });
    await Assignment.findByIdAndUpdate(req.params.id, { jobId: job.id });

    return res.json({ jobId: job.id, status: "pending" });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
