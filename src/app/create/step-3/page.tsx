import type { Metadata } from "next";
import { Step3View } from "@/components/creator/Step3View";

export const metadata: Metadata = {
  title: "Step 3: Preview & Customize — Gift Creator Studio",
};

export default function CreatorStep3Page() {
  return <Step3View />;
}
