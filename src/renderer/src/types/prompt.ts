export interface Prompt {
  id: string;
  type: "hand" | "chat";
  title: string;
  message: string;
}

export interface PromptState {
  prompts: Prompt[];
  pushPrompt: (p: Omit<Prompt, "id">) => void;
  removePrompt: (id: string) => void;
}
