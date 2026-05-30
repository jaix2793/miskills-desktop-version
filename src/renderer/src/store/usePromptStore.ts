import { PromptState } from "@/types/prompt";
import { create } from "zustand";

export const usePromptStore = create<PromptState>((set) => ({
  prompts: [],
  pushPrompt: (p) =>
    set((s) => ({
      prompts: [    
        ...s.prompts,
        { ...p, id: crypto.randomUUID() },
      ],
    })),
  removePrompt: (id) =>
    set((s) => ({
      prompts: s.prompts.filter((p) => p.id !== id),
    })),
}));
