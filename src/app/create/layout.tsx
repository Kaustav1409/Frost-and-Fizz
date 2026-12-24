import type { ReactNode } from "react";
import { CreatorProgressBar } from "@/components/creator/CreatorProgressBar";
import { GiftCreatorProvider } from "@/lib/creator";

export default function CreatorStudioLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <GiftCreatorProvider>
      <div className="min-h-[calc(100vh-88px)] w-full">
        <CreatorProgressBar />
        {children}
      </div>
    </GiftCreatorProvider>
  );
}
