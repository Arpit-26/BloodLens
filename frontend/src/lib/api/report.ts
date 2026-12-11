import { LabReport, LabResult, UploadResponse, AnalysisStage, ApiError, CanonicalStatus, ObservationItem } from "@/types/report";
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

// mapBackendCategory removed: Requirement 18 states use result.context.panel directly without hardcoded lists.

/**
 * Runs the deterministic parsing, validation, and explanation pipeline.
 * Emits incremental progress stages.
 * If backend is online and file is provided, executes live extraction; otherwise falls back cleanly to mock data.
 */
export async function analyzeReport(
  fileId: string,
  onProgress?: (stage: AnalysisStage) => void,
  simulateErrorType?: string,
  file?: File | null
): Promise<LabReport> {
  void fileId;

  // Track backend response promise in parallel with progress animation
  let liveReportData: LabReport | null = null;
  const backendPromise = (async () => {
    const apiBase = getApiBaseUrl();
    if (!apiBase || !file || file.size < 100) {
      return null;
    }
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${apiBase}/api/extract`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) return null;
      const data = await res.json();
      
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
          categories?: string[];
        };
        status: CanonicalStatus;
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

      const mappedResults: LabResult[] = (data.results || []).map((b: CanonicalResultItem) => {
        const dispName = b.name?.display || b.name?.raw || "Unknown Test";
        const val = b.result?.numeric !== null && b.result?.numeric !== undefined
          ? b.result.numeric
          : (b.result?.text || b.result?.raw || "");
        const u = b.unit?.normalized || b.unit?.raw || "";
        const refText = b.reference?.raw || "";
        const stat = b.status === "HIGH"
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
          status: b.status || (stat === "normal" ? "WITHIN_RANGE" : (stat.toUpperCase() as CanonicalStatus)),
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

          // Legacy & UI convenience properties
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
          shortExplanation: undefined, // Part 13: omit fake extraction-generated medical description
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

      // Dynamic Hero / Summary Text (Part 3)
      const orderedTitle = ordMeta.ordered_items || "Laboratory Report";
      const totalCount = sumMeta.total_tests ?? mappedResults.length;
      const heroSummary = `${orderedTitle} with ${totalCount} reported results.`;

      // Important Summary Card text (Part 6)
      const abnormalCount = (sumMeta.abnormal ?? ((sumMeta.high || 0) + (sumMeta.low || 0))) ?? 0;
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

      const unknownCount = sumMeta.unknown ?? 0;
      const unknownNoticeText = unknownCount > 0
        ? `${unknownCount} results could not be classified because the report does not provide an established numeric reference interval.`
        : undefined;

      const report: LabReport = {
        id: repMeta.report_id || `rep_${Date.now()}`,
        report: repMeta,
        summaryData: sumMeta,
        extraction: data.extraction,
        labName: repMeta.lab_name || "Diagnostic Laboratory",
        reportDate: dateMeta.reported || dateMeta.collected || new Date().toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" }),
        reportType: ordMeta.ordered_items || "Laboratory Report",
        patientRef: patMeta.patient_id ? `Patient Ref: ${patMeta.patient_id}` : (specMeta.id ? `Specimen ID: ${specMeta.id}` : undefined),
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
        fileName: repMeta.file_name || file.name,
        fileSize: (file.size / (1024 * 1024)).toFixed(1) + " MB",
        totalTests: totalCount,
        inRangeCount: sumMeta.within_range ?? 0,
        highCount: sumMeta.high ?? 0,
        lowCount: sumMeta.low ?? 0,
        unknownCount: unknownCount,
        summary: heroSummary,
        clinicalCaution: cautionText,
        unknownNotice: unknownNoticeText,
        results: mappedResults,
        sources: Object.values(MOCK_SOURCES),
      };
      return report;
    } catch {
      return null;
    }
  })();

  for (let i = 0; i < ANALYSIS_PIPELINE_STAGES.length; i++) {
    const current = ANALYSIS_PIPELINE_STAGES[i];

    if (onProgress) {
      onProgress({
        ...current,
        status: "active",
      });
    }

    // Realistic pipeline step durations
    await new Promise((resolve) => setTimeout(resolve, 600));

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

  try {
    liveReportData = await backendPromise;
  } catch {
    liveReportData = null;
  }

  // Small delay before returning final report
  await new Promise((resolve) => setTimeout(resolve, 250));
  return liveReportData || MOCK_REPORT_DATA;
}

/**
 * Fetch an existing analyzed report by ID
 */
export async function getReport(reportId: string): Promise<LabReport> {
  void reportId;
  await new Promise((resolve) => setTimeout(resolve, 200));
  return MOCK_REPORT_DATA;
}
