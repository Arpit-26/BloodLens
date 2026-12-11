import { SourceCitation } from "./report";

export interface ChatMessage {
  id: string;
  question: string;
  timestamp: string;
  explanation: string;
  evidenceCitations: SourceCitation[];
  importantLimitation: string;
  followUpSuggestions?: string[];
}

export interface AskQuestionResponse {
  message: ChatMessage;
}
