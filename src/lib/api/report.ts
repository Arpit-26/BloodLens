import { LabReport, UploadResponse, AnalysisStage, ApiError } from "@/types/report";
import { MOCK_REPORT_DATA } from "@/lib/mock-data";

export const ANALYSIS_PIPELINE_STAGES: Omit<AnalysisStage, "status">[] = [
  {
    id: "reading",
    label: "Reading report",
    detail: "We're parsing document layout, test panels, and lab headers.",
  },
  {
    id: "extracting",
    label: "Extracting laboratory values",
    detail: "Extracted 22 analytes, numerical values, units, and reference ranges.",
  },
  {
    id: "verifying",
    label: "Verifying results",
    detail: "Checking results deterministically against printed reference intervals.",
  },
  {
    id: "explaining",
    label: "Preparing explanations",
    detail: "Connecting markers with trusted clinical references (MedlinePlus, NIH, ADA).",
  },
  {
    id: "summarizing",
    label: "Building report summary",
    detail: "Generating patient-friendly overview and talking points for your doctor.",
  },
];

/**
 * Uploads a laboratory report file (PDF).
 * Mocked with async delay; ready to be replaced with a POST /api/reports/upload endpoint.
 */
export async function uploadReport(
  file: File,
  simulateErrorType?: string
): Promise<UploadResponse> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  if (simulateErrorType === "type" || (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf")) {
    const error: ApiError = {
      code: "INVALID_FILE_TYPE",
      message: "Unsupported file format. Please upload your laboratory report as a PDF file.",
      remediation: "Ensure your document has a .pdf extension and is not an image or spreadsheet.",
    };
    throw error;
  }

  // 25MB check
  if (simulateErrorType === "size" || file.size > 25 * 1024 * 1024) {
    const error: ApiError = {
      code: "FILE_TOO_LARGE",
      message: "File exceeds 25 MB size limit.",
      remediation: "Please optimize or compress the PDF or select a smaller report file.",
    };
    throw error;
  }

  return {
    fileId: "file_" + Math.random().toString(36).substring(2, 9),
    fileName: file.name,
    fileSizeBytes: file.size,
    formattedSize: (file.size / (1024 * 1024)).toFixed(1) + " MB",
  };
}

/**
 * Runs the deterministic parsing, validation, and explanation pipeline.
 * Emits incremental progress stages.
 */
export async function analyzeReport(
  fileId: string,
  onProgress?: (stage: AnalysisStage) => void,
  simulateErrorType?: string
): Promise<LabReport> {
  void fileId;
  for (let i = 0; i < ANALYSIS_PIPELINE_STAGES.length; i++) {
    const current = ANALYSIS_PIPELINE_STAGES[i];

    if (onProgress) {
      onProgress({
        ...current,
        status: "active",
      });
    }

    // Realistic pipeline step durations
    await new Promise((resolve) => setTimeout(resolve, 750));

    // Simulate potential pipeline errors if requested
    if (simulateErrorType === "unreadable" && i === 1) {
      const error: ApiError = {
        code: "UNREADABLE_DOCUMENT",
        message: "Unable to extract legible text from this document.",
        remediation: "The document may be password-protected, corrupt, or a low-resolution scan. Please ensure test names and numbers are clearly visible.",
      };
      throw error;
    }

    if (simulateErrorType === "extraction" && i === 2) {
      const error: ApiError = {
        code: "EXTRACTION_FAILED",
        message: "No standard laboratory test tables could be recognized.",
        remediation: "Ensure this is a diagnostic laboratory report with printed test values and reference intervals.",
      };
      throw error;
    }

    if (onProgress) {
      onProgress({
        ...current,
        status: "completed",
      });
    }
  }

  // Small delay before returning final report
  await new Promise((resolve) => setTimeout(resolve, 350));
  return MOCK_REPORT_DATA;
}

/**
 * Fetch an existing analyzed report by ID
 */
export async function getReport(reportId: string): Promise<LabReport> {
  void reportId;
  await new Promise((resolve) => setTimeout(resolve, 200));
  return MOCK_REPORT_DATA;
}
