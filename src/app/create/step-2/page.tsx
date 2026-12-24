import type { Metadata } from "next";
import { Step2View } from "@/components/creator/Step2View";

export const metadata: Metadata = {
  title: "Step 2: Personalize — Gift Creator Studio",
};

export default function CreatorStep2Page() {
  return <Step2View />;
}
