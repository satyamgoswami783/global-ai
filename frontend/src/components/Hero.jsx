import React, { useState } from 'react';
import {
  Search,
  ArrowRight,
  Stethoscope,
  ShieldCheck,
  BookOpen,
  Sparkles,
  Globe,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const QUICK_CHIPS = ['Hair fall', 'PCOS', 'Diabetes', 'Knee pain', 'Poor sleep', 'Weight loss'];

export default function Hero({ onOpenDisclaimer }) {
  const { isDark } = useTheme();
  const [query, setQuery] = useState('');

  const handleExplore = (concernText) => {
    const text = (concernText ?? query).trim();
    const target =
      document.getElementById('chat-assistant') ||
      document.getElementById('inline-category-chatboard') ||
      document.getElementById('categories');

    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (text) {
      window.dispatchEvent(new CustomEvent('health2app:explore', { detail: { query: text } }));
    }
  };

  return (
    <section
      id="home"
      style={{
        backgroundColor: isDark ? '#080D1A' : '#fafcfb',
      }}
      className="w-full py-4 sm:py-6 px-3 sm:px-6 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Main Hero Card */}
        <div
          style={{
            backgroundColor: isDark ? '#0F1C36' : 'var(--theme-soft-bg, #eaf6f2)',
            borderColor: isDark ? '#1e293b' : 'var(--theme-border, #b5d6ce)',
          }}
          className="rounded-[28px] border p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center shadow-sm transition-colors duration-300"
        >
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-4">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-[#163b45] dark:text-white">
              Your Health.<br />Our Medical Wisdom.
            </h1>

            <p className="text-sm sm:text-base text-[#526b68] dark:text-slate-300 max-w-xl">
              Your health questions. Simple answers. Your own language.
            </p>

            {/* Experience Pill */}
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-xs font-semibold text-[#163b45] dark:text-amber-200">
              <Stethoscope className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>38 years of medical experience</span>
              <span className="text-slate-400">|</span>
              <span>Science</span>
              <span className="text-slate-400">|</span>
              <span>AI</span>
            </div>

            {/* Search Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleExplore();
              }}
              className="flex flex-col sm:flex-row gap-2.5 pt-1"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What is your health concern today?"
                  aria-label="What is your health concern today?"
                  style={{ borderColor: isDark ? '#334155' : 'var(--theme-border, #b5d6ce)' }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border bg-white dark:bg-[#0B132B] text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>
              <button
                type="submit"
                style={{ backgroundColor: 'var(--theme-primary, #08665e)' }}
                className="px-5 py-3 rounded-xl text-white font-bold text-sm shadow-xs hover:opacity-95 transition-opacity flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <span>Explore My Health Concern</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Chips */}
            <div className="flex flex-wrap gap-2">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuery(chip);
                    handleExplore(chip);
                  }}
                  style={{
                    color: isDark ? '#e2e8f0' : 'var(--theme-primary, #08665e)',
                    borderColor: isDark ? '#334155' : 'var(--theme-border, #cde2da)',
                  }}
                  className="px-3 py-1.5 rounded-full bg-white dark:bg-[#0B132B] border text-xs font-semibold hover:opacity-90 transition-all cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Right Doctor Card */}
          <div className="lg:col-span-4 flex flex-col items-center text-center p-5 rounded-2xl bg-white/85 dark:bg-[#0B132B]/80 border border-white/70 dark:border-slate-800 shadow-xs">
            <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-2 border-white shadow-md mb-3 bg-white shrink-0">
              <img
                src="/assets/dr_pratap_founder_square.jpg"
                alt="Dr. Pratap Madhukar"
                className="w-full h-full object-cover object-top"
                loading="eager"
              />
            </div>
            <h2 className="text-base font-bold text-[#163b45] dark:text-white">
              Dr. Pratap Madhukar
            </h2>
            <p className="text-xs text-[#526b68] dark:text-slate-400 mt-0.5">
              Founder &amp; Medical Editor
            </p>
            <div className="mt-3 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-[11px] font-bold text-[#163b45] dark:text-amber-200">
              38 years of medical experience
            </div>
            {typeof onOpenDisclaimer === 'function' && (
              <button
                type="button"
                onClick={onOpenDisclaimer}
                style={{ color: isDark ? '#34d399' : 'var(--theme-primary, #08665e)' }}
                className="mt-3 text-[11px] font-semibold hover:underline cursor-pointer"
              >
                Read DPDP &amp; Clinical Disclaimer →
              </button>
            )}
          </div>
        </div>

        {/* Bottom Trust Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-[#0F1C36] border border-slate-200/80 dark:border-slate-800 shadow-2xs text-xs font-semibold text-[#163b45] dark:text-slate-200">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--theme-primary, #08665e)' }} />
            <span>Doctor-Curated Content</span>
          </div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 shrink-0" style={{ color: 'var(--theme-primary, #08665e)' }} />
            <span>Evidence-Based</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--theme-primary, #08665e)' }} />
            <span>AI-Assisted Search</span>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 shrink-0" style={{ color: 'var(--theme-primary, #08665e)' }} />
            <span>Global &amp; Multilingual</span>
          </div>
        </div>
      </div>
    </section>
  );
}
