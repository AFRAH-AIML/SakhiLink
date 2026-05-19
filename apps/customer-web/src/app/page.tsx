import { HeroSection } from "@/components/marketplace/HeroSection";
import { TrustStrip } from "@/components/marketplace/TrustStrip";
import { FeaturedProducts } from "@/components/marketplace/FeaturedProducts";
import { ClusterShowcase } from "@/components/marketplace/ClusterShowcase";
import { ArtisanStories } from "@/components/marketplace/ArtisanStories";
import { WageTransparencySection } from "@/components/marketplace/WageTransparencySection";
import { ImpactStats } from "@/components/marketplace/ImpactStats";
import { CTASection } from "@/components/marketplace/CTASection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustStrip />
      <FeaturedProducts />
      <ClusterShowcase />
      <WageTransparencySection />
      <ArtisanStories />
      <ImpactStats />
      <CTASection />
    </>
  );
}
