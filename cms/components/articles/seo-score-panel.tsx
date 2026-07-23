"use client";

import { CheckCircle2, Circle, Info } from "lucide-react";
import {
  analyzeSeoContent,
  seoScoreTone,
  type SeoScoreInput,
} from "@/lib/seo-content-score";
import { cn } from "@/lib/utils";

type Props = {
  input: SeoScoreInput;
  className?: string;
};

export function SeoScorePanel({ input, className }: Props) {
  const { score, checks, stats } = analyzeSeoContent(input);
  const tone = seoScoreTone(score);

  return (
    <div
      className={cn(
        "rounded-lg border border-slate-200 bg-slate-50/80 p-3",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full text-sm font-bold text-white",
            tone === "good" && "bg-emerald-600",
            tone === "ok" && "bg-amber-500",
            tone === "poor" && "bg-rose-500"
          )}
          title="คะแนน SEO โดยประมาณ"
        >
          <span className="text-lg leading-none">{score}</span>
          <span className="text-[9px] font-medium opacity-90">/100</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">คะแนน SEO</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
            {tone === "good"
              ? "โครงสร้างดี — พร้อมเผยแพร่ได้"
              : tone === "ok"
                ? "ใช้ได้แล้ว แต่ยังมีจุดที่ควรเติม"
                : "ควรปรับหัวข้อ คำอธิบาย หรือเนื้อหาก่อนเผยแพร่"}
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            เนื้อหา ~{stats.words} คำ · H2/H3 {stats.h2 + stats.h3} · รูปในเนื้อหา{" "}
            {stats.images}
          </p>
        </div>
      </div>

      <ul className="mt-3 space-y-1.5">
        {checks.map((check) => (
          <li
            key={check.id}
            className="flex gap-2 rounded-md bg-white/70 px-2 py-1.5 text-[11px] leading-snug"
          >
            {check.passed ? (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            ) : (
              <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" />
            )}
            <span className="min-w-0">
              <span
                className={cn(
                  "font-medium",
                  check.passed ? "text-slate-800" : "text-slate-700"
                )}
              >
                {check.label}
              </span>
              {!check.passed && (
                <span className="mt-0.5 flex items-start gap-1 text-slate-500">
                  <Info className="mt-0.5 h-3 w-3 shrink-0" />
                  {check.tip}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
