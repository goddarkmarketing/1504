import { redirect } from "next/navigation";
import { InstallForm } from "@/components/install/install-form";
import { isInstalled } from "@/lib/install";

export const metadata = { title: "ติดตั้งระบบ" };

export default function InstallPage() {
  if (isInstalled()) redirect("/login");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#144278_0%,_#0B2E59_45%,_#071a33_100%)]" />
      <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="relative z-10 w-full max-w-xl">
        <InstallForm />
      </div>
    </div>
  );
}
