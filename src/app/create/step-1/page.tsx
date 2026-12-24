import { Suspense } from "react";
import type { Metadata } from "next";
import { Step1View } from "@/components/creator/Step1View";
import { LoadingState } from "@/components/ui/LoadingState";

export const metadata: Metadata = {
  title: "Step 1: Choose Your Keepsake — Gift Creator Studio",
};

export default function CreatorStep1Page() {
  return (
    <Suspense fallback={<LoadingState label="Opening Gift Creator Studio..." />}>
      <Step1View />
    </Suspense>
  );
}
