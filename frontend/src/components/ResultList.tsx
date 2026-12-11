import React, { useState, useMemo } from "react";
import { LabResult, SourceCitation } from "@/types/report";
import { ResultCard } from "./ResultCard";
import { Search, Filter, ChevronDown } from "lucide-react";

interface ResultListProps {
  results: LabResult[];
  sources: SourceCitation[];
  onAskAboutTest?: (testName: string) => void;
}

export function ResultList({ results, sources, onAskAboutTest }: ResultListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "out-of-range" | "normal" | "unknown">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Extract unique panels / categories dynamically (Part 18, 19)
  const categories = useMemo(() => {
    const set = new Set<string>();
    results.forEach((r) => {
      const panel = r.context?.panel || r.category;
      if (panel) set.add(panel);
    });
    return Array.from(set);
  }, [results]);

  // Compute counts
  const outOfRangeCount = useMemo(
    () =>
      results.filter((r) => {
        const s = String(r.status).toUpperCase();
        return s === "HIGH" || s === "LOW";
      }).length,
    [results]
  );

  const withinRangeCount = useMemo(
    () =>
      results.filter((r) => {
        const s = String(r.status).toUpperCase();
        return s === "WITHIN_RANGE" || s === "NORMAL";
      }).length,
    [results]
  );

  const unknownCount = useMemo(
    () =>
      results.filter((r) => {
        const s = String(r.status).toUpperCase();
        return s === "UNKNOWN";
      }).length,
    [results]
  );

  // Filtered results
  const filteredResults = useMemo(() => {
    return results.filter((item) => {
      const s = String(item.status).toUpperCase();

      // Status filter
      if (statusFilter === "out-of-range" && s !== "HIGH" && s !== "LOW") {
        return false;
      }
      if (statusFilter === "normal" && s !== "WITHIN_RANGE" && s !== "NORMAL") {
        return false;
      }
      if (statusFilter === "unknown" && s !== "UNKNOWN") {
        return false;
      }

      // Panel/Category filter
      const itemPanel = item.context?.panel || item.category;
      if (categoryFilter !== "all" && itemPanel !== categoryFilter) {
        return false;
      }

      // Search query (matches visible display name, panel, or raw reference)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const dispName = (item.name?.display || item.testNameDisplay || item.testName || "").toLowerCase();
        const panelName = (itemPanel || "").toLowerCase();
        const refText = (item.reference?.raw || item.referenceText || "").toLowerCase();
        if (!dispName.includes(q) && !panelName.includes(q) && !refText.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [results, statusFilter, categoryFilter, searchQuery]);

  // Toggle item expansion
  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(results.map((r) => r.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  return (
    <section className="space-y-4 text-left">
      {/* Section Header & Expand/Collapse Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-surface-border">
        <div>
          <h2 className="text-lg font-semibold text-slateText-primary tracking-tight">
            Laboratory Results
          </h2>
          <p className="text-xs text-slateText-muted mt-0.5">
            Click any test to inspect the medical evidence, clinical meaning, and doctor discussion points.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={expandAll}
            className="text-slateText-secondary hover:text-brand-800 font-medium px-2 py-1 rounded hover:bg-surface-muted transition-colors"
          >
            Expand all
          </button>
          <span className="text-surface-border">•</span>
          <button
            type="button"
            onClick={collapseAll}
            className="text-slateText-secondary hover:text-brand-800 font-medium px-2 py-1 rounded hover:bg-surface-muted transition-colors"
          >
            Collapse all
          </button>
        </div>
      </div>

      {/* Filter and Search Bar (Part 18) */}
      <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between bg-surface-muted/60 p-2.5 rounded-xl border border-surface-border">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              statusFilter === "all"
                ? "bg-white text-slateText-primary shadow-subtle border border-surface-border font-semibold"
                : "text-slateText-secondary hover:text-slateText-primary hover:bg-white/50"
            }`}
          >
            All tests ({results.length})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("out-of-range")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors ${
              statusFilter === "out-of-range"
                ? "bg-white text-rose-900 shadow-subtle border border-rose-200/80 font-semibold"
                : "text-slateText-secondary hover:text-rose-900 hover:bg-white/50"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Out of range ({outOfRangeCount})
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("normal")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors ${
              statusFilter === "normal"
                ? "bg-white text-emerald-900 shadow-subtle border border-emerald-200/80 font-semibold"
                : "text-slateText-secondary hover:text-emerald-900 hover:bg-white/50"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Within range ({withinRangeCount})
          </button>

          {unknownCount > 0 && (
            <button
              type="button"
              onClick={() => setStatusFilter("unknown")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                statusFilter === "unknown"
                  ? "bg-white text-slate-800 shadow-subtle border border-slate-300 font-semibold"
                  : "text-slateText-secondary hover:text-slate-800 hover:bg-white/50"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              Unable to determine ({unknownCount})
            </button>
          )}
        </div>

        {/* Right side: Dynamic Panel Dropdown & Search Input */}
        <div className="flex items-center gap-2">
          {/* Dynamic Panel Filter (Part 18) */}
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by test category"
              className="appearance-none pl-7 pr-8 py-1.5 text-xs bg-white border border-surface-border rounded-lg text-slateText-secondary font-medium hover:border-surface-borderHover focus:outline-none focus:border-brand-600 cursor-pointer"
            >
              <option value="all">All Panels</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <Filter className="w-3 h-3 text-slateText-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ChevronDown className="w-3 h-3 text-slateText-muted absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Search Box */}
          <div className="relative flex-1 md:w-52">
            <Search className="w-3.5 h-3.5 text-slateText-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-surface-border rounded-lg placeholder-slateText-muted focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600/30"
            />
          </div>
        </div>
      </div>

      {/* Results List */}
      {filteredResults.length > 0 ? (
        <div className="space-y-2.5">
          {filteredResults.map((result) => (
            <ResultCard
              key={result.id}
              result={result}
              sources={sources}
              isExpanded={expandedIds.has(result.id)}
              onToggle={() => toggleExpand(result.id)}
              onAskAboutTest={onAskAboutTest}
            />
          ))}
        </div>
      ) : (
        <div className="p-8 text-center bg-surface-muted/40 rounded-xl border border-dashed border-surface-border">
          <p className="text-sm font-medium text-slateText-secondary">
            No matching results found
          </p>
          <p className="text-xs text-slateText-muted mt-1">
            Try adjusting your search query or filter selection.
          </p>
        </div>
      )}
    </section>
  );
}
