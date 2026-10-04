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
  const [statusFilter, setStatusFilter] = useState<"all" | "out-of-range" | "normal">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(["res_vitd"])); // Expand first abnormal test by default for discovery

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    results.forEach((r) => set.add(r.category));
    return Array.from(set);
  }, [results]);

  // Compute counts
  const outOfRangeCount = useMemo(
    () => results.filter((r) => r.status === "high" || r.status === "low").length,
    [results]
  );
  const normalCount = useMemo(
    () => results.filter((r) => r.status === "normal").length,
    [results]
  );

  // Filtered results
  const filteredResults = useMemo(() => {
    return results.filter((item) => {
      // Status filter
      if (statusFilter === "out-of-range" && item.status !== "high" && item.status !== "low") {
        return false;
      }
      if (statusFilter === "normal" && item.status !== "normal") {
        return false;
      }

      // Category filter
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = item.testName.toLowerCase().includes(q);
        const matchesCategory = item.category.toLowerCase().includes(q);
        const matchesExplanation = item.shortExplanation.toLowerCase().includes(q);
        if (!matchesName && !matchesCategory && !matchesExplanation) {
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
    <section className="space-y-4">
      {/* Section Header & Search / Filters Toolbar */}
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

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between bg-surface-muted/60 p-2.5 rounded-xl border border-surface-border">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              statusFilter === "all"
                ? "bg-white text-slateText-primary shadow-subtle border border-surface-border"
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
                ? "bg-white text-amber-900 shadow-subtle border border-amber-200/80 font-semibold"
                : "text-slateText-secondary hover:text-amber-900 hover:bg-white/50"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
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
            Within range ({normalCount})
          </button>
        </div>

        {/* Right side: Category Dropdown & Search Input */}
        <div className="flex items-center gap-2">
          {/* Category Filter */}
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
        /* Empty Filter State */
        <div className="p-8 text-center rounded-xl border border-dashed border-surface-border bg-white text-slateText-secondary">
          <p className="text-sm font-medium text-slateText-primary">No matching laboratory tests found</p>
          <p className="text-xs text-slateText-muted mt-1">
            Try adjusting your search query or reset your panel filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("all");
              setCategoryFilter("all");
            }}
            className="mt-3 text-xs font-semibold text-brand-800 hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </section>
  );
}
