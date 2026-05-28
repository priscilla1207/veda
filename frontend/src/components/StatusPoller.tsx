"use client";
import { useEffect } from "react";
import { useAssignmentStore } from "@/store/assignmentStore";

// Polls every 3s as fallback when WebSocket misses an update
export function StatusPoller({ assignmentId }: { assignmentId: string }) {
  const { currentAssignment, fetchAssignment } = useAssignmentStore();

  useEffect(() => {
    if (!assignmentId) return;
    if (currentAssignment?.status === "completed" || currentAssignment?.status === "failed") return;

    const interval = setInterval(() => {
      fetchAssignment(assignmentId);
    }, 3000);

    return () => clearInterval(interval);
  }, [assignmentId, currentAssignment?.status]);

  return null;
}
