import React from "react";
import Link from "next/link";
import { BloodLensLogo } from "./BloodLensLogo";

export function Footer() {
  return (
    <footer className="w-full bg-surface-container-low border-t border-surface-container-high py-space-xl mt-auto">
      <div className="max-w-5xl mx-auto px-gutter flex flex-col gap-space-xl">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-space-lg">
          {/* Brand & Mission */}
          <div className="lg:col-span-5 flex flex-col gap-space-sm">
            <Link href="/" className="inline-block">
              <BloodLensLogo className="h-8 w-auto" />
            </Link>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-sm leading-relaxed">
              Grounded, evidence-based interpretation of blood tests and clinical diagnostic
              paperwork. Built for patient empowerment without false panic.
            </p>
            <div className="inline-flex items-center gap-2 mt-space-xs text-xs font-medium text-secondary">
              <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse" />
              <span>In-Memory Session Processing • No Account Required</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 flex flex-col gap-space-xs">
            <h4 className="font-label-sm text-label-sm uppercase font-semibold text-secondary tracking-wider mb-1">
              Platform
            </h4>
            <Link
              href="/"
              className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Home
            </Link>
            <Link
              href="/features"
              className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Features
            </Link>
            <Link
              href="/about"
              className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              About BloodLens
            </Link>
            <Link
              href="/contact"
              className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Contact Support
            </Link>
          </div>

          {/* Clinical & Evidence */}
          <div className="lg:col-span-3 flex flex-col gap-space-xs">
            <h4 className="font-label-sm text-label-sm uppercase font-semibold text-secondary tracking-wider mb-1">
              Clinical Integrity
            </h4>
            <Link
              href="/features#literature"
              className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Evidence Grounding
            </Link>
            <Link
              href="/about#how-it-works"
              className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Deterministic Pipeline
            </Link>
            <Link
              href="/features#validation"
              className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Zero-Diagnosis Safety
            </Link>
            <Link
              href="/contact"
              className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors"
            >
              Institutional Partnerships
            </Link>
          </div>

          {/* Privacy & Trust */}
          <div className="lg:col-span-2 flex flex-col gap-space-xs">
            <h4 className="font-label-sm text-label-sm uppercase font-semibold text-secondary tracking-wider mb-1">
              Privacy &amp; Trust
            </h4>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              In-Memory Session Processing
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              No Account Required
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Non-Diagnostic Scope
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              HTTPS In-Transit Encryption
            </span>
          </div>
        </div>

        {/* Clinical Disclaimer & Copyright */}
        <div className="pt-space-md border-t border-surface-container-high flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md">
          <div className="max-w-3xl">
            <p className="font-data-range text-data-range text-on-surface-variant leading-relaxed">
              <strong>Medical Disclaimer:</strong> BloodLens provides clinical informatics education
              and structured interpretation of diagnostic paperwork. It does not provide medical
              advice, diagnosis, or treatment regimens. Always consult with a qualified healthcare
              provider regarding diagnostic lab results and clinical symptoms.
            </p>
          </div>
          <div className="shrink-0 flex flex-col sm:flex-row items-start sm:items-center gap-space-sm text-xs text-secondary">
            <span>© 2026 BloodLens Inc.</span>
            <span className="hidden sm:inline">•</span>
            <span>BloodLens Engine v1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
