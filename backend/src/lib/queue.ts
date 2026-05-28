import { Queue } from "bullmq";
import { redisConnection } from "./redis";

export const assessmentQueue = new Queue("assessment-generation", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});
