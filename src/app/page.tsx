import { AnimatedFeatureTour } from "@/components/landing/AnimatedFeatureTour";
import { BottomCtaSection } from "@/components/landing/BottomCtaSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FeaturePreviewsSection } from "@/components/landing/FeaturePreviewsSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { PillarsSection } from "@/components/landing/PillarsSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <PillarsSection />
      <FeaturePreviewsSection />
      <HowItWorksSection />
      <AnimatedFeatureTour />
      <FaqSection />
      <BottomCtaSection />
    </>
  );
}
