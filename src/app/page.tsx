import Navbar from '../components/layout/Navbar';
import HeroSection from '../components/sections/HeroSection';
import PainSection from '../components/sections/PainSection';
import SolutionSection from '../components/sections/SolutionSection';
import HowItWorksSection from '../components/sections/HowItWorksSection';
import BenefitsSection from '../components/sections/BenefitsSection';
import SocialProofSection from '../components/sections/SocialProofSection';
import EarningsCalculator from '../components/sections/EarningsCalculator';
import FAQSection from '../components/sections/FAQSection';
import FinalCTASection from '../components/sections/FinalCTASection';
import Footer from '../components/layout/Footer';

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-grow">
        <HeroSection />
        <PainSection />
        <SolutionSection />
        <HowItWorksSection />
        <BenefitsSection />
        <SocialProofSection />
        <EarningsCalculator />
        <FAQSection />
        <FinalCTASection />
      </main>
      <Footer />
    </>
  );
}

