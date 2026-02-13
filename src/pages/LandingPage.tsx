import { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../lib/routes';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import TrustedBySection from '../components/TrustedBySection';
import StickyCTABar from '../components/StickyCTABar';
import AsSeenOnSection from '../components/AsSeenOnSection';
import SpotCountdown from '../components/SpotCountdown';
import LiveCounter from '../components/LiveCounter';

// Lazy load below-the-fold components for better initial load performance
const DemoBookingSection = lazy(() => import('../components/DemoBookingSection'));
const BetaInviteSection = lazy(() => import('../components/BetaInviteSection'));
const FreeScanSection = lazy(() => import('../components/FreeScanSection'));
const HowItWorksSection = lazy(() => import('../components/HowItWorksSection'));
const ProductShowcase = lazy(() => import('../components/ProductShowcase'));
const SocialProofBar = lazy(() => import('../components/SocialProofBar'));
const PricingSection = lazy(() => import('../components/PricingSection'));
const ConfidenceSection = lazy(() => import('../components/ConfidenceSection'));
const CompetitorComparison = lazy(() => import('../components/CompetitorComparison'));
const PricingDecisionGuide = lazy(() => import('../components/PricingDecisionGuide'));
const ExampleScenarios = lazy(() => import('../components/ExampleScenarios'));
const InteractiveROICalculator = lazy(() => import('../components/InteractiveROICalculator'));
const ROIFactorsSection = lazy(() => import('../components/ROIFactorsSection'));
const ThreeStepsSection = lazy(() => import('../components/ThreeStepsSection'));
const BeforeAfterComparison = lazy(() => import('../components/BeforeAfterComparison'));
const SocialProofSection = lazy(() => import('../components/SocialProofSection'));
const GuaranteeSection = lazy(() => import('../components/GuaranteeSection'));
const DataTransparencySection = lazy(() => import('../components/DataTransparencySection'));
const DemoValueCalculator = lazy(() => import('../components/DemoValueCalculator'));
const QuickQuoteForm = lazy(() => import('../components/QuickQuoteForm'));
const DemoPrepSection = lazy(() => import('../components/DemoPrepSection'));
const FAQSection = lazy(() => import('../components/FAQSection'));
const FinalCTASection = lazy(() => import('../components/FinalCTASection'));
const Footer = lazy(() => import('../components/Footer'));
const ExitIntentPopup = lazy(() => import('../components/ExitIntentPopup'));
const LiveChat = lazy(() => import('../components/LiveChat'));

// Loading fallback component
const SectionLoader = () => (
  <div className="py-12 flex items-center justify-center">
    <div className="animate-pulse text-[#00D9FF]">Loading...</div>
  </div>
);

export default function LandingPage() {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate(ROUTES.LOGIN);
  };

  const handleSignUp = () => {
    navigate(ROUTES.SIGNUP);
  };

  const handleScan = () => {
    navigate(ROUTES.FREE_SCAN);
  };

  const handleDashboard = () => {
    navigate(ROUTES.DASHBOARD);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />

      {/* Sticky CTA bar - always visible after scrolling */}
      <StickyCTABar />

      {/* CONVERSION-OPTIMIZED FLOW - Clear CTAs, Trust, and Easy Booking */}
      <HeroSection onNavigateToSignUp={handleSignUp} />                  {/* 1. Hero with strong CTAs and $14K loss */}
      <TrustedBySection />                                                      {/* 1.5. Trusted By - Brand logos & stats */}
      <AsSeenOnSection />                                                       {/* 2. CREDIBILITY - Featured In, Stats, Trust Badges */}
      <div className="bg-gradient-to-b from-[#0a0a0a] via-[#1a1a2e] to-[#0a0a0a] py-12 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SpotCountdown />                                                     {/* Urgency: Limited demo spots */}
          <LiveCounter />                                                       {/* Social proof: Live activity */}
        </div>
      </div>

      {/* Lazy-loaded below-the-fold components */}
      <Suspense fallback={<SectionLoader />}>
        <DemoBookingSection />                                                    {/* 3. CALENDAR UP FRONT - Easy booking */}
      <BetaInviteSection />                                              {/* 4. BETA INVITE - Join first 20 operators */}
      <FreeScanSection />                                                {/* 4.5. FREE $500 SCAN - Lead magnet */}
      <HowItWorksSection />                                                     {/* 5. What Is Our AI-Powered Business Advisor */}
      <ProductShowcase />                                                       {/* 6. Dashboard Screenshots - Tech Credibility */}
      <SocialProofBar />                                                        {/* 7. $1.2M+, 87%, 127 users */}
      <PricingSection />                                                 {/* 9. TRANSPARENT PRICING - Clear tiers */}
      <ConfidenceSection />                                                     {/* 10. CONFIDENCE - Risk-free, proven results */}
      <CompetitorComparison />                                           {/* 11. Why Choose ON1ON - Competitor Comparison */}
      <PricingDecisionGuide />                                                  {/* 12. Find Your Perfect Plan - Interactive Quiz */}
      <ExampleScenarios />                                                      {/* 13. Real-World Success Stories */}
      <InteractiveROICalculator />                                              {/* 14. Calculate Your ROI - Interactive Tool */}
      <ROIFactorsSection />                                                     {/* 15. What Influences Your Results */}
      <ThreeStepsSection />                                                     {/* 16. 3 Simple Steps timeline */}
      <BeforeAfterComparison />                                                 {/* 17. Before/After Comparison */}
      <SocialProofSection />                                                    {/* 18. Trust badges & credibility */}
      <GuaranteeSection />                                                      {/* 20. Why Vegas Operators Choose ON1ON */}
      <DataTransparencySection />                                               {/* 21. Data Sources + Security */}
      <DemoValueCalculator />                                                   {/* 22. Your Demo Will Show You THIS */}
      <QuickQuoteForm onNavigateToPricing={() => {
        const pricingSection = document.getElementById('pricing');
        if (pricingSection) {
          pricingSection.scrollIntoView({ behavior: 'smooth' });
        }
      }} />                                                        {/* 23. Get Your Custom Quote - Quick Form */}
      <DemoPrepSection />                                            {/* 24. Have These Ready */}
      <FAQSection />                                                            {/* 25. Common Questions */}
      <FinalCTASection />                                            {/* 27. Final conversion CTA */}
      <Footer />                                                                {/* 28. Footer with trust badges */}
      <ExitIntentPopup />                                                       {/* Exit-intent popup */}
      <LiveChat />                                                              {/* Tawk.to live chat widget */}
      </Suspense>
    </div>
  );
}
