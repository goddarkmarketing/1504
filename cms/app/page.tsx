import { redirect } from "next/navigation";
import { isInstalled } from "@/lib/install";

export default function HomePage() {
  if (!isInstalled()) redirect("/install");
  redirect("/dashboard");
}
