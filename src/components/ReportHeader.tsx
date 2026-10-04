import React from "react";
import { LabReport } from "@/types/report";
import { GitCompare, RotateCcw, Calendar, Building2, CheckCircle2, ArrowUp, ArrowDown } from "lucide-react";

interface ReportHeaderProps {
  report: LabReport;
  onReset: () => void;
  onOpenCompare: () => void;
}

export function ReportHeader({ report, onReset, onOpenCompare }: ReportHeaderProps) {
  return (
    <header className="rounded-2xl border border-surface-border bg-white p-5 sm:p-6 shadow-subtle space-y-5">
      {/* Top row: Identity and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-surface-border/70">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-800 mb-1">
            <Building2 className="w-3.5 h-3.5 text-brand-700" />
            <span>{report.labName}</span>
            {report.patientRef && (
              <>
                <span className="text-surface-border">•</span>
                <span className="text-slateText-muted font-normal normal-case">{report.patientRef}</span>
              </>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slateText-primary tracking-tight">
            {report.reportType}
          </h1>
          <div className="flex items-center gap-1.5 text-xs text-slateText-secondary mt-1">
            <Calendar className="w-3.5 h-3.5 text-slateText-muted" />
            <span>Report date: {report.reportDate}</span>
            <span className="text-surface-border mx-1">•</span>
            <span className="font-mono text-[11px] text-slateText-muted">{report.fileName}</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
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

      {/* Compact Overview Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Total Analyzed */}
        <div className="p-3 rounded-xl bg-surface-muted/50 border border-surface-border/80">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slateText-muted">
            Total Analyzed
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slateText-primary mt-0.5">
            {report.totalTests}
          </div>
          <div className="text-[11px] text-slateText-muted mt-0.5">
            Identified laboratory markers
          </div>
        </div>

        {/* Within Range */}
        <div className="p-3 rounded-xl bg-status-normalBg/60 border border-status-normalBorder/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-status-normalText">
              Within Range
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 text-status-normalDot" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-status-normalText mt-0.5">
            {report.inRangeCount}
          </div>
          <div className="text-[11px] text-status-normalText/80 mt-0.5">
            Standard baseline interval
          </div>
        </div>

        {/* High */}
        <div className="p-3 rounded-xl bg-status-highBg/60 border border-status-highBorder/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-status-highText">
              High
            </span>
            <ArrowUp className="w-3.5 h-3.5 text-status-highDot" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-status-highText mt-0.5">
            {report.highCount}
          </div>
          <div className="text-[11px] text-status-highText/80 mt-0.5">
            Above reference ceiling
          </div>
        </div>

        {/* Low */}
        <div className="p-3 rounded-xl bg-status-lowBg/60 border border-status-lowBorder/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-status-lowText">
              Low
            </span>
            <ArrowDown className="w-3.5 h-3.5 text-status-lowDot" />
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-status-lowText mt-0.5">
            {report.lowCount}
          </div>
          <div className="text-[11px] text-status-lowText/80 mt-0.5">
            Below reference floor
          </div>
        </div>
      </div>
    </header>
  );
}
