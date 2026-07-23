"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type CategoryOption = { value: string; label: string };

export function ContentFilters({
  categories,
  q,
  category,
  status,
  searchPlaceholder = "ค้นหาชื่อ หรือ slug...",
}: {
  categories: CategoryOption[];
  q: string;
  category: string;
  status: string;
  searchPlaceholder?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function apply(form: HTMLFormElement) {
    const fd = new FormData(form);
    const params = new URLSearchParams(searchParams.toString());
    const nextQ = String(fd.get("q") || "").trim();
    const nextCategory = String(fd.get("category") || "");
    const nextStatus = String(fd.get("status") || "");

    if (nextQ) params.set("q", nextQ);
    else params.delete("q");
    if (nextCategory) params.set("category", nextCategory);
    else params.delete("category");
    if (nextStatus) params.set("status", nextStatus);
    else params.delete("status");

    startTransition(() => {
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname);
    });
  }

  return (
    <form
      className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:flex-wrap sm:items-center"
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
    >
      <div className="relative min-w-[12rem] flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          name="q"
          defaultValue={q}
          placeholder={searchPlaceholder}
          className="pl-9"
        />
      </div>
      <Select name="category" defaultValue={category} className="w-full sm:w-52">
        <option value="">ทุกหมวดหมู่</option>
        {categories.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </Select>
      <Select name="status" defaultValue={status} className="w-full sm:w-40">
        <option value="">ทุกสถานะ</option>
        <option value="PUBLISHED">เผยแพร่</option>
        <option value="DRAFT">ฉบับร่าง</option>
      </Select>
      <Button type="submit" variant="secondary" disabled={pending}>
        กรอง
      </Button>
      {(q || category || status) && (
        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          onClick={() => startTransition(() => router.push(pathname))}
        >
          ล้าง
        </Button>
      )}
    </form>
  );
}
