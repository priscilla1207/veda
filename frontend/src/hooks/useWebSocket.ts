"use client";
import { useEffect, useRef } from "react";
import { useAssignmentStore } from "@/store/assignmentStore";
import { Assignment } from "@/types";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:4000/ws";

export function useWebSocket(assignmentId?: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const { updateAssignmentStatus, setWsStatus, fetchAssignment } = useAssignmentStore();

  useEffect(() => {
    if (!assignmentId) return;

    setWsStatus("connecting");
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus("connected");
      ws.send(JSON.stringify({ type: "subscribe", assignmentId }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "assignment_update" && msg.assignmentId === assignmentId) {
          updateAssignmentStatus(assignmentId, {
            status: msg.status,
          } as Partial<Assignment>);

          // When completed, fetch full data including generated paper
          if (msg.status === "completed") {
            fetchAssignment(assignmentId);
          }
        }
      } catch {
        // ignore
      }
    };

    ws.onclose = () => setWsStatus("disconnected");
    ws.onerror = () => setWsStatus("disconnected");

    return () => {
      ws.close();
      wsRef.current = null;
    };
  }, [assignmentId]);
}
