import {
  LabReport,
  LabResult,
  UploadResponse,
  AnalysisStage,
  ApiError,
  CanonicalStatus,
  ObservationItem,
  ReferenceCategoryItem,
} from "@/types/report";
import { MOCK_REPORT_DATA, MOCK_SOURCES } from "@/lib/mock-data";
import { getApiBaseUrl } from "./config";

export const ANALYSIS_PIPELINE_STAGES: Omit<AnalysisStage, "status">[] = [
  {
    id: "reading",
    label: "Reading report",
    detail: "We're parsing document layout, test panels, and lab headers.",
  },
  {
    id: "extracting",
    label: "Extracting laboratory values",
    detail: "Extracted analytes, numerical values, units, and reference ranges.",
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
 * Validates and prepares a laboratory report PDF for upload.
 */
export async function uploadReport(
  file: File,
  simulateErrorType?: string,
): Promise<UploadResponse> {
  await new Promise((resolve) => setTimeout(resolve, 250));

  if (
    simulateErrorType === "type" ||
    (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf")
  ) {
    const error: ApiError = {
      code: "INVALID_FILE_TYPE",
      message: "Unsupported file format. Please upload your laboratory report as a PDF file.",
      remediation: "Ensure your document has a .pdf extension and is not an image or spreadsheet.",
    };
    throw error;
  }

  if (simulateErrorType === "size" || file.size > 25 * 1024 * 1024) {
    const error: ApiError = {
      code: "FILE_TOO_LARGE",
      message: "File exceeds 25 MB size limit.",
      remediation: "Please optimize or compress the PDF or select a smaller report file.",
    };
    throw error;
  }

  // Verify actual PDF magic header (%PDF-) when a real file is uploaded
  if (!simulateErrorType && file.size >= 5) {
    try {
      const header = await file.slice(0, 16).text();
      if (!header.trimStart().startsWith("%PDF-")) {
        const error: ApiError = {
          code: "INVALID_FILE_TYPE",
          message: "This file is not a valid PDF document.",
          remediation:
            "The file has a .pdf extension, but its contents are not a readable PDF. Download the PDF directly from your lab portal and upload again.",
        };
        throw error;
      }
    } catch (err) {
      if ((err as ApiError)?.code) throw err;
    }
  }

  return {
    fileId: "file_" + Math.random().toString(36).substring(2, 9),
    fileName: file.name,
    fileSizeBytes: file.size,
    formattedSize: (file.size / (1024 * 1024)).toFixed(1) + " MB",
  };
}

interface CanonicalResultItem {
  id: string;
  name: {
    raw: string;
    display: string;
    canonical?: string | null;
    source_marker?: string | null;
  };
  result: {
    type: string;
    raw: string;
    numeric?: number | null;
    text?: string | null;
    observations?: ObservationItem[];
  };
  unit: {
    raw?: string | null;
    normalized?: string | null;
  };
  reference: {
    raw?: string | null;
    low?: number | null;
    high?: number | null;
    operator?: string | null;
    categories?: ReferenceCategoryItem[];
  };
  status: CanonicalStatus;
  concern?: boolean;
  report_flag?: string | null;
  context: {
    panel?: string | null;
    subsection?: string | null;
    sample_type?: string | null;
  };
  provenance: {
    page: number;
    source_text: string;
    bbox?: number[];
    method: string;
    confidence: number;
  };
  requires_review?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapBackendResponse(data: any, fallbackFileName: string, fallbackSizeBytes: number): LabReport {
  const mappedResults: LabResult[] = (data.results || []).map((b: CanonicalResultItem) => {
    const dispName = b.name?.display || b.name?.raw || "Unknown Test";
    const val =
      b.result?.numeric !== null && b.result?.numeric !== undefined
        ? b.result.numeric
        : b.result?.text || b.result?.raw || "";
    const u = b.unit?.normalized || b.unit?.raw || "";
    const refText = b.reference?.raw || "";
    const stat =
      b.status === "HIGH"
        ? "high"
        : b.status === "LOW"
          ? "low"
          : b.status === "WITHIN_RANGE"
            ? "normal"
            : "unknown";

    return {
      id: b.id || `res_${Math.random().toString(36).substring(2, 7)}`,
      name: {
        raw: b.name?.raw || dispName,
        display: dispName,
        canonical: b.name?.canonical || null,
        source_marker: b.name?.source_marker || null,
      },
      result: {
        type: b.result?.type || "numeric",
        raw: b.result?.raw || String(val),
        numeric: b.result?.numeric ?? null,
        text: b.result?.text ?? null,
        observations: b.result?.observations || [],
      },
      unit: {
        raw: b.unit?.raw || null,
        normalized: b.unit?.normalized || null,
      },
      reference: {
        raw: b.reference?.raw || null,
        low: b.reference?.low ?? null,
        high: b.reference?.high ?? null,
        operator: b.reference?.operator || null,
        categories: b.reference?.categories || [],
      },
      status:
        b.status ||
        (stat === "normal" ? "WITHIN_RANGE" : (stat.toUpperCase() as CanonicalStatus)),
      concern: b.concern,
      report_flag: b.report_flag || null,
      context: {
        panel: b.context?.panel || null,
        subsection: b.context?.subsection || null,
        sample_type: b.context?.sample_type || null,
      },
      provenance: {
        page: b.provenance?.page ?? 1,
        source_text: b.provenance?.source_text || "",
        bbox: b.provenance?.bbox || [],
        method: b.provenance?.method || "pdf_text",
        confidence: b.provenance?.confidence ?? 0.99,
      },
      requires_review: b.requires_review ?? false,

      testName: dispName,
      testNameDisplay: dispName,
      testNameRaw: b.name?.raw || "",
      sourceMarker: b.name?.source_marker || undefined,
      category: b.context?.panel || "General Diagnostics",
      value: val,
      unitText: u,
      unitRaw: b.unit?.raw || undefined,
      unitNormalized: b.unit?.normalized || undefined,
      referenceLow: b.reference?.low ?? undefined,
      referenceHigh: b.reference?.high ?? undefined,
      referenceText: refText,
      referenceCategories: b.reference?.categories || [],
      shortExplanation: undefined,
      measures: b.context?.panel || undefined,
      resultMeaning: undefined,
      clinicalSignificance: undefined,
      discussPrompt: undefined,
      sourceIds: ["medline_labs"],
    };
  });

  const repMeta = data.report || {};
  const sumMeta = data.summary || {};
  const patMeta = repMeta.patient || {};
  const dateMeta = repMeta.dates || {};
  const ordMeta = repMeta.ordering || {};
  const specMeta = repMeta.specimen || {};

  const orderedTitle = ordMeta.ordered_items || "Laboratory Report";
  const totalCount = sumMeta.total_tests ?? mappedResults.length;
  const heroSummary = `${orderedTitle} with ${totalCount} reported results.`;

  const abnormalCount = (sumMeta.abnormal ?? (sumMeta.high || 0) + (sumMeta.low || 0)) ?? 0;
  let cautionText = "";
  if (abnormalCount > 0) {
    if ((sumMeta.high || 0) > 0 && (sumMeta.low || 0) === 0) {
      cautionText = `${sumMeta.high} results are above the reference intervals reported by the laboratory.`;
    } else if ((sumMeta.low || 0) > 0 && (sumMeta.high || 0) === 0) {
      cautionText = `${sumMeta.low} results are below the reference intervals reported by the laboratory.`;
    } else {
      cautionText = `${abnormalCount} results are outside the reference intervals reported by the laboratory.`;
    }
  } else {
    cautionText = "No results were flagged outside the reported reference intervals.";
  }

  const unknownCount = (sumMeta.unknown ?? 0) + (sumMeta.informational ?? 0);
  const unknownNoticeText =
    unknownCount > 0
      ? `${unknownCount} results could not be classified because the report does not provide an established numeric reference interval.`
      : undefined;

  const sizeBytes = repMeta.file_size_bytes || fallbackSizeBytes;

  return {
    id: repMeta.report_id || `rep_${Date.now()}`,
    report: repMeta,
    summaryData: sumMeta,
    extraction: data.extraction,
    labName: repMeta.lab_name || "Diagnostic Laboratory",
    reportDate:
      dateMeta.reported ||
      dateMeta.collected ||
      new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    reportType: ordMeta.ordered_items || "Laboratory Report",
    patientRef: patMeta.patient_id
      ? `Patient Ref: ${patMeta.patient_id}`
      : specMeta.id
        ? `Specimen ID: ${specMeta.id}`
        : undefined,
    patientName: patMeta.name || null,
    patientAge: patMeta.age || undefined,
    patientGender: patMeta.gender || undefined,
    dob: patMeta.date_of_birth || undefined,
    specimenId: specMeta.id || undefined,
    dateCollected: dateMeta.collected || undefined,
    dateReceived: dateMeta.received || undefined,
    dateReported: dateMeta.reported || undefined,
    fasting: specMeta.fasting || undefined,
    orderedItems: ordMeta.ordered_items || undefined,
    reportNumber: repMeta.report_number || undefined,
    fileName: repMeta.file_name || fallbackFileName,
    fileSize: (sizeBytes / (1024 * 1024)).toFixed(1) + " MB",
    totalTests: totalCount,
    inRangeCount: sumMeta.within_range ?? 0,
    highCount: sumMeta.high ?? 0,
    lowCount: sumMeta.low ?? 0,
    unknownCount,
    informationalCount: sumMeta.informational ?? 0,
    summary: heroSummary,
    clinicalCaution: cautionText,
    unknownNotice: unknownNoticeText,
    results: mappedResults,
    sources: Object.values(MOCK_SOURCES),
  };
}

type BackendOutcome =
  | { kind: "report"; report: LabReport }
  | { kind: "error"; error: ApiError }
  | { kind: "mock" };

async function runPipelineAnimationAndAwait(
  backendPromise: Promise<BackendOutcome>,
  onProgress?: (stage: AnalysisStage) => void,
  simulateErrorType?: string,
): Promise<LabReport> {
  let settled: BackendOutcome | null = null;
  backendPromise.then((res) => {
    settled = res;
  });

  for (let i = 0; i < ANALYSIS_PIPELINE_STAGES.length; i++) {
    // Stop immediately on the processing screen if backend validation rejected the PDF
    if (settled && (settled as BackendOutcome).kind === "error") {
      throw (settled as Extract<BackendOutcome, { kind: "error" }>).error;
    }

    const current = ANALYSIS_PIPELINE_STAGES[i];
    if (onProgress) {
      onProgress({ ...current, status: "active" });
    }

    await new Promise((resolve) => setTimeout(resolve, 480));

    if (settled && (settled as BackendOutcome).kind === "error") {
      throw (settled as Extract<BackendOutcome, { kind: "error" }>).error;
    }

    if (simulateErrorType === "unreadable" && i === 1) {
      const error: ApiError = {
        code: "UNREADABLE_DOCUMENT",
        message: "Unable to extract legible text from this document.",
        remediation:
          "The document may be password-protected, corrupt, or a low-resolution scan. Please ensure test names and numbers are clearly visible.",
      };
      throw error;
    }

    if (simulateErrorType === "extraction" && i === 2) {
      const error: ApiError = {
        code: "EXTRACTION_FAILED",
        message: "No standard laboratory test tables could be recognized.",
        remediation:
          "Ensure this is a diagnostic laboratory report with printed test values and reference intervals.",
      };
      throw error;
    }

    if (onProgress) {
      onProgress({ ...current, status: "completed" });
    }
  }

  const finalOutcome = await backendPromise;
  if (finalOutcome.kind === "error") {
    throw finalOutcome.error;
  }

  await new Promise((resolve) => setTimeout(resolve, 200));
  if (finalOutcome.kind === "report") {
    return finalOutcome.report;
  }
  return MOCK_REPORT_DATA;
}

function mapErrorCode(rawCode?: string): ApiError["code"] {
  switch (rawCode) {
    case "INVALID_FILE_TYPE":
    case "EMPTY_FILE":
    case "FILE_READ_ERROR":
      return "INVALID_FILE_TYPE";
    case "FILE_TOO_LARGE":
      return "FILE_TOO_LARGE";
    case "UNREADABLE_DOCUMENT":
      return "UNREADABLE_DOCUMENT";
    case "NOT_A_LAB_REPORT":
      return "NOT_A_LAB_REPORT";
    case "EXTRACTION_FAILED":
      return "EXTRACTION_FAILED";
    default:
      return "NOT_A_LAB_REPORT";
  }
}

/**
 * Runs deterministic PDF validation and extraction on the backend.
 * Stops at the processing screen with a clear ApiError if the PDF is not a valid blood report.
 */
export async function analyzeReport(
  fileId: string,
  onProgress?: (stage: AnalysisStage) => void,
  simulateErrorType?: string,
  file?: File | null,
): Promise<LabReport> {
  void fileId;

  const backendPromise = (async (): Promise<BackendOutcome> => {
    if (simulateErrorType) {
      return { kind: "mock" };
    }

    const apiBase = getApiBaseUrl();
    if (!apiBase) {
      return {
        kind: "error",
        error: {
          code: "ANALYSIS_FAILED",
          message: "No analysis server is configured to validate and extract this PDF.",
          remediation: "Please try again once the analysis server is connected.",
        },
      };
    }

    if (!file || file.size === 0) {
      return {
        kind: "error",
        error: {
          code: "INVALID_FILE_TYPE",
          message: "The selected PDF file is empty (0 bytes).",
          remediation: "Please choose a valid text-based blood report PDF and upload again.",
        },
      };
    }

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${apiBase}/api/extract`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        let code: ApiError["code"] = "NOT_A_LAB_REPORT";
        let message = "This PDF does not appear to be a valid blood or laboratory report.";
        let remediation =
          "Please upload a text-based PDF laboratory report containing test results and reference ranges.";

        try {
          const errJson = await res.json();
          const errObj = errJson?.error;
          if (errObj) {
            code = mapErrorCode(errObj.code);
            if (errObj.message) message = errObj.message;
            if (Array.isArray(errObj.details) && errObj.details.length > 0) {
              remediation = errObj.details.join(" ");
            }
          } else if (errJson?.detail) {
            message = String(errJson.detail);
          }
        } catch {
          // ignore JSON parse errors
        }

        return {
          kind: "error",
          error: { code, message, remediation },
        };
      }

      const data = await res.json();
      return {
        kind: "report",
        report: mapBackendResponse(data, file.name, file.size),
      };
    } catch {
      return {
        kind: "error",
        error: {
          code: "ANALYSIS_FAILED",
          message: "Unable to connect to the analysis server to validate and read your PDF.",
          remediation:
            "Make sure the backend server is running and reachable, then retry or upload again.",
        },
      };
    }
  })();

  return runPipelineAnimationAndAwait(backendPromise, onProgress, simulateErrorType);
}

/**
 * Runs sample report extraction via POST /api/extract/sample (with fallback to /sterling_accuris_report.pdf or mock).
 */
export async function analyzeSampleReport(
  onProgress?: (stage: AnalysisStage) => void,
): Promise<LabReport> {
  const backendPromise = (async (): Promise<BackendOutcome> => {
    const apiBase = getApiBaseUrl();
    if (!apiBase) return { kind: "mock" };
    try {
      const res = await fetch(`${apiBase}/api/extract/sample`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        return {
          kind: "report",
          report: mapBackendResponse(data, "Sterling_Accuris_Pathology_Report.pdf", 6908257),
        };
      }
    } catch {
      // fall through
    }

    try {
      const pdfRes = await fetch("/sterling_accuris_report.pdf");
      if (!pdfRes.ok) return { kind: "mock" };
      const blob = await pdfRes.blob();
      const formData = new FormData();
      formData.append(
        "file",
        new File([blob], "Sterling_Accuris_Pathology_Report.pdf", { type: "application/pdf" }),
      );
      const res = await fetch(`${apiBase}/api/extract`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) return { kind: "mock" };
      const data = await res.json();
      return {
        kind: "report",
        report: mapBackendResponse(data, "Sterling_Accuris_Pathology_Report.pdf", blob.size),
      };
    } catch {
      return { kind: "mock" };
    }
  })();

  return runPipelineAnimationAndAwait(backendPromise, onProgress);
}

/**
 * Fetch an existing analyzed report by ID
 */
export async function getReport(reportId: string): Promise<LabReport> {
  void reportId;
  await new Promise((resolve) => setTimeout(resolve, 200));
  return MOCK_REPORT_DATA;
}
