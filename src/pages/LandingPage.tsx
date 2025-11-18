import Hero from '../components/Hero';
import TrustBadge from '../components/TrustBadge';
import ProductCards from '../components/ProductCards';
import BundleSection from '../components/BundleSection';
import SocialProof from '../components/SocialProof';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';

export default function LandingPage() {
  return (
    <>
      <Hero />
      <TrustBadge />
      <ProductCards />
      <BundleSection />
      <SocialProof />
      <Testimonials />
      <FAQ />
      <Footer />
    </>
  );
}
