import { ClosingCtaBanner } from "@/components/home/ClosingCtaBanner";
import { GiftingRitual } from "@/components/home/GiftingRitual";
import { HeroSection } from "@/components/home/HeroSection";
import { SignatureKeepsakes } from "@/components/home/SignatureKeepsakes";

export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <SignatureKeepsakes />
      <GiftingRitual />
      <ClosingCtaBanner />
    </div>
  );
}
