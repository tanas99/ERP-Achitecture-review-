import type { Metadata } from "next";
import { getRequestContext } from "@/server/auth/context";
import { authorize } from "@/server/auth/authorize";
import { FairyVillage } from "@/modules/village/ui/fairy-village";

export const metadata: Metadata = { title: "Aldea · Tana's Bakery" };

export default async function AldeaPage() {
  const ctx = await getRequestContext();
  authorize(ctx, "dashboard:view");
  return <FairyVillage />;
}
