import { redirect } from "next/navigation";

export default function LegacyNewHandoff() {
  redirect("/app/handoffs/new");
}