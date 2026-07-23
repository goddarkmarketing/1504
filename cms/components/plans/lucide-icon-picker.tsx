"use client";

import { useMemo, useState } from "react";
import * as LucideIcons from "lucide-react";
import { Check, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const ICON_NAMES = [
  "shield-check",
  "shield",
  "shield-alert",
  "heart-pulse",
  "heart",
  "hand-heart",
  "hospital",
  "stethoscope",
  "pill",
  "car",
  "home",
  "building-2",
  "plane",
  "dog",
  "cat",
  "baby",
  "users",
  "user",
  "piggy-bank",
  "wallet",
  "coins",
  "landmark",
  "trending-up",
  "line-chart",
  "armchair",
  "umbrella",
  "phone",
  "mail",
  "map-pin",
  "clock",
  "calendar",
  "check",
  "check-circle",
  "star",
  "award",
  "handshake",
  "file",
  "file-text",
  "clipboard-list",
  "clipboard-check",
  "credit-card",
  "badge-percent",
  "sparkles",
  "zap",
  "messages-square",
  "scan-search",
  "scale",
  "headphones",
  "download",
] as const;

function toPascalCase(name: string) {
  return name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function getIcon(name: string) {
  const key = toPascalCase(name) as keyof typeof LucideIcons;
  const candidate = LucideIcons[key] as unknown;
  if (typeof candidate === "function" || (candidate && typeof candidate === "object" && "$$typeof" in (candidate as object))) {
    return candidate as React.ComponentType<{ className?: string }>;
  }
  return LucideIcons.HelpCircle as React.ComponentType<{ className?: string }>;
}

export function LucideIconView({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = getIcon(name);
  return <Icon className={className} />;
}

export function LucideIconPicker({
  value,
  onChange,
  compact = false,
}: {
  value: string;
  onChange: (name: string) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ICON_NAMES;
    return ICON_NAMES.filter((name) => name.includes(q));
  }, [query]);

  const SelectedIcon = getIcon(value || "shield-check");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {compact ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0"
            title={value || "เลือกไอคอน"}
            aria-label="เลือกไอคอน"
          >
            <SelectedIcon className="h-4 w-4 text-navy" />
          </Button>
        ) : (
          <Button type="button" variant="outline" className="w-full justify-start gap-2">
            <SelectedIcon className="h-4 w-4 text-navy" />
            <span className="truncate">{value || "เลือกไอคอน"}</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>เลือกไอคอน</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="ค้นหาไอคอน..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="grid max-h-[50vh] grid-cols-4 gap-2 overflow-y-auto sm:grid-cols-5">
          {filtered.map((name) => {
            const Icon = getIcon(name);
            const active = value === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => {
                  onChange(name);
                  setOpen(false);
                }}
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-lg border p-3 text-center transition-colors hover:bg-slate-50",
                  active ? "border-navy bg-navy/5" : "border-slate-200"
                )}
                title={name}
              >
                <Icon className="h-5 w-5 text-navy" />
                <span className="line-clamp-1 text-[10px] text-slate-500">{name}</span>
                {active && (
                  <span className="absolute right-1 top-1 rounded-full bg-navy p-0.5 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
