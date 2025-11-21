import Hero from '../components/Hero';
import WhereYourMoneyGoes from '../components/WhereYourMoneyGoes';
import TrustBadge from '../components/TrustBadge';
import ProductCards from '../components/ProductCards';
import BundleSection from '../components/BundleSection';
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
      <Hero />
      <WhereYourMoneyGoes onStartAudit={onNavigateToSignUp} />
      <TrustBadge />
      <ProductCards
        onNavigateToRevenueAuditor={onNavigateToRevenueAuditor}
        onNavigateToPermitPredictor={onNavigateToPermitPredictor}
        onNavigateToPricing={onNavigateToPricing}
      />
      <BundleSection onNavigateToPricing={onNavigateToPricing} />
      <SocialProof />
      <Testimonials />
      <FAQ />
      <Footer />
    </>
  );
}
