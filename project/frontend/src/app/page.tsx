import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingFeatures } from "@/components/landing/landing-features";
import { LandingGuide } from "@/components/landing/landing-guide";
import { LandingFooter } from "@/components/landing/landing-footer";

export default function LandingPage() {
  return (
    <div className={"min-h-screen"}>
      <LandingHeader />
      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingGuide />
      </main>
      <LandingFooter />
    </div>
  );
}

