import type { Metadata } from "next";
import { Step4View } from "@/components/creator/Step4View";

export const metadata: Metadata = {
  title: "Step 4: Share Your Gift — Gift Creator Studio",
};

export default function CreatorStep4Page() {
  return <Step4View />;
}
