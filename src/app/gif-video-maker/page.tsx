import type { Metadata } from "next";
import { GifVideoMakerExperience } from "@/components/experiences/GifVideoMakerExperience";

export const metadata: Metadata = {
  title: "GIF & Video Greeting Maker",
  description:
    "Create personalized animated Christmas and New Year GIFs or up to 60-second video greetings and attach them to your private digital gift.",
};

export default function GifVideoMakerPage() {
  return <GifVideoMakerExperience />;
}
