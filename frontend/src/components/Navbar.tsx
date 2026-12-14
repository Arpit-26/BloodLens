"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BloodLensLogo } from "./BloodLensLogo";

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Features", href: "/features" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <nav className="w-full bg-surface-container-lowest/90 backdrop-blur-md border-b border-surface-container-high sticky top-0 z-40 transition-all">
      <div className="max-w-7xl mx-auto px-gutter h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group focus:outline-none">
          <BloodLensLogo
            iconClassName="h-9 w-9 sm:h-10 sm:w-10"
            textClassName="text-[1.45rem] sm:text-[1.6rem]"
            className="transition-transform group-hover:scale-[1.02]"
          />
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`font-label-md text-label-md transition-colors ${
                  isActive
                    ? "text-primary font-semibold border-b-2 border-primary pb-0.5"
                    : "text-on-surface-variant hover:text-primary font-medium"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right CTA Button & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            href="/#analyzer-workbench"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md font-medium rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-primary-container"
          >
            <span className="material-symbols-outlined text-[18px]">upload_file</span>
            <span>Analyze Report</span>
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container focus:outline-none"
            aria-label="Toggle Navigation"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileMenuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-surface-container-high bg-surface-container-lowest px-gutter py-4 flex flex-col gap-3 animate-fade-in">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg font-label-md text-label-md transition-colors ${
                  isActive
                    ? "bg-secondary-container/50 text-primary font-semibold"
                    : "text-on-surface-variant hover:bg-surface-container"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-surface-container-high">
            <Link
              href="/#analyzer-workbench"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-primary-container text-on-primary font-label-md text-label-md font-medium rounded-lg shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">upload_file</span>
              <span>Analyze Report</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
