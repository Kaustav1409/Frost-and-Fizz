import type { Metadata } from "next";
import { PhotoStudioExperience } from "@/components/experiences/PhotoStudioExperience";

export const metadata: Metadata = {
  title: "Christmas Photo Studio",
  description:
    "Frame personal photographs in luxury festive borders, customize holiday typography, export high-resolution PNGs, and attach them to your digital gift.",
};

export default function PhotoStudioPage() {
  return <PhotoStudioExperience />;
}
