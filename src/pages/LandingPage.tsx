import Hero from '../components/Hero';
import WhereYourMoneyGoes from '../components/WhereYourMoneyGoes';
import TrustBadge from '../components/TrustBadge';
import HowSISavesYouMoney from '../components/HowSISavesYouMoney';
import WhatIsSI from '../components/WhatIsSI';
import StartFreeDashboard from '../components/StartFreeDashboard';
import ProductCards from '../components/ProductCards';
import BundleSection from '../components/BundleSection';
import PricingSection from '../components/PricingSection';
import SocialProof from '../components/SocialProof';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';

interface LandingPageProps {
  onNavigateToRevenueAuditor?: () => void;
  onNavigateToPermitPredictor?: () => void;
  onNavigateToPricing?: () => void;
  onNavigateToSignUp?: () => void;
}

export default function LandingPage({
  onNavigateToRevenueAuditor,
  onNavigateToPermitPredictor,
  onNavigateToPricing,
  onNavigateToSignUp
}: LandingPageProps) {
  return (
    <>
      <Hero onNavigateToSignUp={onNavigateToSignUp} />
      <WhereYourMoneyGoes onStartAudit={onNavigateToSignUp} />
      <TrustBadge />
      <HowSISavesYouMoney
        onNavigateToRevenueAuditor={onNavigateToRevenueAuditor}
        onNavigateToPermitPredictor={onNavigateToPermitPredictor}
        onNavigateToPricing={onNavigateToPricing}
      />
      <WhatIsSI onStartAudit={onNavigateToSignUp} />
      <ProductCards
        onNavigateToRevenueAuditor={onNavigateToRevenueAuditor}
        onNavigateToPermitPredictor={onNavigateToPermitPredictor}
        onNavigateToPricing={onNavigateToPricing}
      />
      <StartFreeDashboard onNavigateToSignUp={onNavigateToSignUp} />
      <SocialProof />
      <Testimonials />
      <PricingSection
        onNavigateToSignUp={onNavigateToSignUp}
        onNavigateToRevenueAuditor={onNavigateToRevenueAuditor}
        onNavigateToPricing={onNavigateToPricing}
      />
      <FAQ />
      <Footer />
    </>
  );
}
