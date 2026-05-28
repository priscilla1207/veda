import { create } from "zustand";
import { Assignment, AssignmentFormData } from "@/types";
import axios from "axios";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface AssignmentStore {
  assignments: Assignment[];
  currentAssignment: Assignment | null;
  isLoading: boolean;
  error: string | null;
  wsStatus: "disconnected" | "connecting" | "connected";

  createAssignment: (data: AssignmentFormData) => Promise<string>;
  fetchAssignment: (id: string) => Promise<void>;
  fetchAssignments: () => Promise<void>;
  regenerate: (id: string) => Promise<void>;
  updateAssignmentStatus: (id: string, update: Partial<Assignment>) => void;
  setWsStatus: (status: "disconnected" | "connecting" | "connected") => void;
  clearError: () => void;
}

export const useAssignmentStore = create<AssignmentStore>((set, get) => ({
  assignments: [],
  currentAssignment: null,
  isLoading: false,
  error: null,
  wsStatus: "disconnected",

  createAssignment: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("subject", data.subject);
      formData.append("dueDate", data.dueDate);
      formData.append("questionTypes", JSON.stringify(data.questionTypes));
      formData.append("numberOfQuestions", String(data.numberOfQuestions));
      formData.append("totalMarks", String(data.totalMarks));
      formData.append("difficulty", data.difficulty);
      if (data.additionalInstructions) {
        formData.append("additionalInstructions", data.additionalInstructions);
      }
      if (data.file) {
        formData.append("file", data.file);
      }

      const res = await axios.post(`${API}/api/assignments`, formData);
      return res.data.assignmentId;
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? err.response?.data?.error : "Failed to create assignment";
      set({ error: msg });
      throw new Error(msg);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchAssignment: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axios.get(`${API}/api/assignments/${id}`);
      set({ currentAssignment: res.data });
    } catch {
      set({ error: "Failed to fetch assignment" });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchAssignments: async () => {
    try {
      const res = await axios.get(`${API}/api/assignments`);
      set({ assignments: res.data });
    } catch {
      // silent fail for list
    }
  },

  regenerate: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await axios.post(`${API}/api/assignments/${id}/regenerate`);
      set((state) => ({
        currentAssignment: state.currentAssignment
          ? { ...state.currentAssignment, status: "pending", generatedPaper: undefined }
          : null,
      }));
    } catch {
      set({ error: "Failed to regenerate" });
    } finally {
      set({ isLoading: false });
    }
  },

  updateAssignmentStatus: (id, update) => {
    set((state) => ({
      currentAssignment:
        state.currentAssignment?._id === id
          ? { ...state.currentAssignment, ...update }
          : state.currentAssignment,
    }));
  },

  setWsStatus: (status) => set({ wsStatus: status }),
  clearError: () => set({ error: null }),
}));
