export type CanonicalStatus = "WITHIN_RANGE" | "HIGH" | "LOW" | "INFORMATIONAL" | "UNKNOWN";
export type ResultStatus = "normal" | "low" | "high" | "informational" | "unknown" | CanonicalStatus;

export interface SourceCitation {
  id: string;
  title: string;
  publisher: string;
  url: string;
  summary: string;
  badge?: string;
  lastUpdated?: string;
}

export interface ObservationItem {
  value_numeric: number | null;
  value_text: string;
  unit_raw: string | null;
  unit_normalized: string | null;
}

export interface CanonicalResultName {
  raw: string;
  display: string;
  canonical: string | null;
  source_marker: string | null;
}

export interface CanonicalResultValue {
  type: string;
  raw: string;
  numeric: number | null;
  text: string | null;
  observations: ObservationItem[];
}

export interface CanonicalResultUnit {
  raw: string | null;
  normalized: string | null;
}

export interface ReferenceCategoryItem {
  name: string;
  low?: number | null;
  high?: number | null;
  operator?: string | null;
}

export interface CanonicalReferenceRange {
  raw: string | null;
  low: number | null;
  high: number | null;
  operator: string | null;
  categories: ReferenceCategoryItem[];
}

export interface CanonicalResultContext {
  panel: string | null;
  subsection: string | null;
  sample_type: string | null;
}

export interface CanonicalProvenance {
  page: number;
  source_text: string;
  bbox: number[];
  method: string;
  confidence: number;
}

export interface LabResult {
  id: string;
  name?: CanonicalResultName;
  result?: CanonicalResultValue;
  unit?: CanonicalResultUnit | string;
  reference?: CanonicalReferenceRange;
  status: CanonicalStatus | ResultStatus;
  concern?: boolean;
  report_flag?: string | null;
  context?: CanonicalResultContext;
  provenance?: CanonicalProvenance;
  requires_review?: boolean;

  // Convenience mappings for UI components
  testName: string;
  testNameRaw?: string;
  testNameDisplay?: string;
  testNameNormalized?: string;
  category: string;
  value: number | string;
  valueRaw?: string;
  unitText?: string;
  unitRaw?: string;
  unitNormalized?: string;
  referenceLow?: number;
  referenceHigh?: number;
  referenceText: string;
  referenceCategories?: ReferenceCategoryItem[];
  resultType?: string;
  sourceMarker?: string;
  shortExplanation?: string;
  measures?: string;
  resultMeaning?: string;
  clinicalSignificance?: string;
  discussPrompt?: string;
  sourceIds?: string[];
}

export interface ReportMetadata {
  report_id: string;
  file_name: string;
  file_size_bytes: number;
  lab_name: string | null;
  report_number: string | null;
  patient: {
    name: string | null;
    patient_id: string | null;
    date_of_birth: string | null;
    age: number | null;
    gender: string | null;
  };
  dates: {
    collected: string | null;
    received: string | null;
    reported: string | null;
  };
  ordering: {
    physician: string | null;
    ordered_items: string | null;
  };
  specimen: {
    type: string | null;
    id: string | null;
    fasting: string | null;
  };
}

export interface ExtractionSummary {
  total_tests: number;
  within_range: number;
  high: number;
  low: number;
  unknown: number;
  informational?: number;
  abnormal: number;
  abnormal_tests: string[];
}

export interface ExtractionTelemetry {
  status: "complete" | "partial" | "failed";
  pages_processed: number;
  ocr_pages: number;
  accepted_results: number;
  rejected_candidates: number;
  requires_review: number;
  warnings: string[];
  extraction_method: "pdf_text" | "ocr" | "mixed";
}

export interface LabReport {
  id: string;
  report?: ReportMetadata;
  summaryData?: ExtractionSummary;
  extraction?: ExtractionTelemetry;
  results: LabResult[];
  sources: SourceCitation[];

  // Formatted top-level attributes
  labName: string;
  reportDate: string;
  reportType: string;
  patientRef?: string;
  patientName?: string | null;
  patientAge?: number | null;
  patientGender?: string | null;
  reportNumber?: string | null;
  dob?: string | null;
  specimenId?: string | null;
  dateCollected?: string | null;
  dateReceived?: string | null;
  dateReported?: string | null;
  fasting?: string | null;
  orderedItems?: string | null;
  fileName: string;
  fileSize: string;
  totalTests: number;
  inRangeCount: number;
  highCount: number;
  lowCount: number;
  unknownCount: number;
  informationalCount?: number;
  summary: string;
  clinicalCaution: string;
  unknownNotice?: string;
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
  code:
    | "INVALID_FILE_TYPE"
    | "FILE_TOO_LARGE"
    | "UNREADABLE_DOCUMENT"
    | "NOT_A_LAB_REPORT"
    | "EXTRACTION_FAILED"
    | "ANALYSIS_FAILED"
    | "UNKNOWN_ERROR";
  message: string;
  remediation?: string;
}
