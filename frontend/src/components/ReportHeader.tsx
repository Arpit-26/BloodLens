import React, { useState, useEffect } from "react";
import { LabReport } from "@/types/report";
import {
  GitCompare,
  RotateCcw,
  Building2,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ReportHeaderProps {
  report: LabReport;
  onReset: () => void;
  onOpenCompare: () => void;
}

function formatDate(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const parts = dateStr.trim().split("/");
  if (parts.length === 3) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const m = parseInt(parts[0], 10) - 1;
    const d = parseInt(parts[1], 10);
    const y = parts[2];
    if (m >= 0 && m < 12 && !isNaN(d)) {
      return `${months[m]} ${d}, ${y}`;
    }
  }
  return dateStr;
}

export function ReportHeader({ report, onReset, onOpenCompare }: ReportHeaderProps) {
  const [showDetails, setShowDetails] = useState(false);

  // Summary Validation in development (Part 5)
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      const reconciled =
        (report.inRangeCount || 0) +
        (report.highCount || 0) +
        (report.lowCount || 0) +
        (report.unknownCount || 0);
      if (reconciled !== report.totalTests) {
        console.warn(
          `[BloodLens Reconcile Warning] within_range (${report.inRangeCount}) + high (${report.highCount}) + low (${report.lowCount}) + unknown (${report.unknownCount}) = ${reconciled} !== total_tests (${report.totalTests})`
        );
      }
    }
  }, [report]);

  const labName = report.labName || report.report?.lab_name || "Diagnostic Laboratory";
  const orderedTitle = report.orderedItems || report.report?.ordering?.ordered_items || report.reportType || "Laboratory Report";

  // Demographics
  const age = report.patientAge ?? report.report?.patient?.age;
  const gender = report.patientGender || report.report?.patient?.gender;
  const demographicsParts: string[] = [];
  if (age !== null && age !== undefined) demographicsParts.push(`Age ${age}`);
  if (gender) demographicsParts.push(gender);
  const demoText = demographicsParts.join(" • ");

  // Dates
  const collectedDate = formatDate(report.dateCollected || report.report?.dates?.collected);
  const reportedDate = formatDate(report.dateReported || report.report?.dates?.reported);
  const receivedDate = formatDate(report.dateReceived || report.report?.dates?.received);

  // Identifiers
  const specimenId = report.specimenId || report.report?.specimen?.id;
  const reportNumber = report.reportNumber || report.report?.report_number;
  const dob = formatDate(report.dob || report.report?.patient?.date_of_birth) || report.dob || report.report?.patient?.date_of_birth;
  const fasting = report.fasting || report.report?.specimen?.fasting;
  const patientName = report.patientName || report.report?.patient?.name;

  return (
    <header className="rounded-2xl border border-surface-border bg-white p-5 sm:p-6 shadow-subtle space-y-5 text-left">
      {/* Top Section: Recommended Header Layout (Part 1) */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-surface-border/70">
        <div className="space-y-1.5">
          {/* Lab Name */}
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-800">
            <Building2 className="w-3.5 h-3.5 text-brand-700" />
            <span>{labName}</span>
            {patientName && (
              <>
                <span className="text-surface-border">•</span>
                <span className="text-slateText-primary font-medium normal-case">
                  Patient: {patientName}
                </span>
              </>
            )}
          </div>

          {/* Test / Panel Title */}
          <h1 className="text-xl sm:text-2xl font-bold text-slateText-primary tracking-tight">
            {orderedTitle}
          </h1>

          {/* Demographics & Dates */}
          <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slateText-secondary pt-0.5">
            {demoText && <span className="font-medium text-slateText-primary">{demoText}</span>}
            {demoText && (collectedDate || reportedDate) && <span className="text-surface-border">•</span>}
            {collectedDate && <span>Collected {collectedDate}</span>}
            {collectedDate && reportedDate && <span className="text-surface-border">•</span>}
            {reportedDate && <span>Reported {reportedDate}</span>}
          </div>

          {/* Specimen ID & Report Number */}
          <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-slateText-muted pt-0.5 font-mono">
            {specimenId && <span>Specimen ID: {specimenId}</span>}
            {specimenId && reportNumber && <span className="text-surface-border">•</span>}
            {reportNumber && <span>Report No: {reportNumber}</span>}
          </div>

          {/* Compact Expandable "Report details" Button (Part 2) */}
          <div className="pt-1.5">
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900 transition-colors"
            >
              <span>{showDetails ? "Hide report details" : "Report details"}</span>
              {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={onOpenCompare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slateText-secondary bg-surface-muted hover:bg-surface-subtle hover:text-slateText-primary border border-surface-border rounded-lg transition-colors"
          >
            <GitCompare className="w-3.5 h-3.5 text-slateText-muted" />
            <span>Compare with previous report</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slateText-secondary hover:text-slateText-primary hover:bg-surface-muted border border-surface-border rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slateText-muted" />
            <span>Analyze another report</span>
          </button>
        </div>
      </div>

      {/* Expanded Report Details Area (Part 2) */}
      {showDetails && (
        <div className="p-4 rounded-xl bg-surface-muted/60 border border-surface-border animate-fade-in text-xs space-y-3">
          <div className="font-semibold text-slateText-primary uppercase tracking-wider text-[11px]">
            Laboratory Report Metadata
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            <div>
              <span className="block text-[11px] text-slateText-muted">Report number</span>
              <span className="font-medium text-slateText-primary">{reportNumber || "Not provided"}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slateText-muted">Specimen ID</span>
              <span className="font-medium text-slateText-primary">{specimenId || "Not provided"}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slateText-muted">Date of birth</span>
              <span className="font-medium text-slateText-primary">{dob || "Not provided"}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slateText-muted">Age</span>
              <span className="font-medium text-slateText-primary">{age !== undefined && age !== null ? `${age} years` : "Not provided"}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slateText-muted">Sex</span>
              <span className="font-medium text-slateText-primary">{gender || "Not provided"}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slateText-muted">Date collected</span>
              <span className="font-medium text-slateText-primary">{collectedDate || "Not provided"}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slateText-muted">Date received</span>
              <span className="font-medium text-slateText-primary">{receivedDate || "Not provided"}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slateText-muted">Date reported</span>
              <span className="font-medium text-slateText-primary">{reportedDate || "Not provided"}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slateText-muted">Fasting status</span>
              <span className="font-medium text-slateText-primary">{fasting || "Not provided"}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slateText-muted">Ordered item</span>
              <span className="font-medium text-slateText-primary">{orderedTitle || "Not provided"}</span>
            </div>
          </div>
        </div>
      )}

      {/* Summary Statistics Bar (Part 4) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {/* Total Results */}
        <div className="p-3 rounded-xl bg-surface-muted/50 border border-surface-border/80">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slateText-muted">
            Total Results
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slateText-primary mt-1">
            {report.totalTests}
          </div>
        </div>

        {/* Within Report Range */}
        <div className="p-3 rounded-xl bg-status-normalBg/60 border border-status-normalBorder/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-status-normalText">
              Within Report Range
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 text-status-normalDot shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-status-normalText mt-1">
            {report.inRangeCount}
          </div>
        </div>

        {/* High */}
        <div className="p-3 rounded-xl bg-status-highBg/60 border border-status-highBorder/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-status-highText">
              High
            </span>
            <ArrowUp className="w-3.5 h-3.5 text-status-highDot shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-status-highText mt-1">
            {report.highCount}
          </div>
        </div>

        {/* Low */}
        <div className="p-3 rounded-xl bg-status-lowBg/60 border border-status-lowBorder/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-status-lowText">
              Low
            </span>
            <ArrowDown className="w-3.5 h-3.5 text-status-lowDot shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-status-lowText mt-1">
            {report.lowCount}
          </div>
        </div>

        {/* Unable to Determine */}
        <div className="p-3 rounded-xl bg-status-unknownBg/60 border border-status-unknownBorder/70 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-status-unknownText">
              Unable to Determine
            </span>
            <HelpCircle className="w-3.5 h-3.5 text-status-unknownDot shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-status-unknownText mt-1">
            {report.unknownCount}
          </div>
        </div>
      </div>
    </header>
  );
}
