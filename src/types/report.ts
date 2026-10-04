export type ResultStatus = "normal" | "low" | "high" | "unknown";

export interface SourceCitation {
  id: string;
  title: string;
  publisher: string;
  url: string;
  summary: string;
  badge?: string;
  lastUpdated?: string;
}

export interface LabResult {
  id: string;
  testName: string;
  category: "CBC" | "Lipid Profile" | "Liver Function" | "Kidney & Electrolytes" | "Metabolic & Glucose" | "Vitamins & Iron" | "Thyroid";
  value: number | string;
  unit: string;
  referenceLow?: number;
  referenceHigh?: number;
  referenceText: string;
  status: ResultStatus;
  shortExplanation: string;
  measures: string;
  resultMeaning: string;
  clinicalSignificance: string;
  discussPrompt: string;
  sourceIds: string[];
}

export interface LabReport {
  id: string;
  labName: string;
  reportDate: string;
  reportType: string;
  patientRef?: string;
  fileName: string;
  fileSize: string;
  totalTests: number;
  inRangeCount: number;
  highCount: number;
  lowCount: number;
  unknownCount: number;
  summary: string;
  clinicalCaution: string;
  results: LabResult[];
  sources: SourceCitation[];
}

export type AnalysisStageKey =
  | "reading"
  | "extracting"
  | "verifying"
  | "explaining"
  | "summarizing"
  | "complete";

export interface AnalysisStage {
  id: AnalysisStageKey;
  label: string;
  detail: string;
  status: "pending" | "active" | "completed";
}

export interface UploadResponse {
  fileId: string;
  fileName: string;
  fileSizeBytes: number;
  formattedSize: string;
}

export interface ApiError {
  code: "INVALID_FILE_TYPE" | "FILE_TOO_LARGE" | "UNREADABLE_DOCUMENT" | "EXTRACTION_FAILED" | "ANALYSIS_FAILED" | "UNKNOWN_ERROR";
  message: string;
  remediation?: string;
}
