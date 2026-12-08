import { SMO_PLANS } from "../components/data/SMO_PLANS";
import PriceSection from "../components/PriceSection";
import UltraFooter from "../components/UltraFooter";
import CTAMarquee from "../components/CTAMarquee";
import Navbar from "../components/Navbar";
import HeroOrbit from "../components/HeroOrbit";
import SeoMetaDesc from '../components/SeoMetaDesc';

const SmoPackages = () => {
  return (
    <div>
      <SeoMetaDesc
  title="SMO Pricing Plans | Affordable Social Media Optimization Packages"
  description="Explore MakeOlix's affordable SMO pricing plans designed to grow your brand on social media. Get expert content creation, profile optimization, audience engagement"
  url="https://makeolix.com/pricing/smo"
/>
      <Navbar></Navbar>
      <HeroOrbit
        title={"SMO PRICING"}
        primaryBtnText={"Discuss With Us"}
        primaryLink={"/contact-us"}
        secondaryBtnText={"Know More"}
        secondaryLink={"/about-us"}
      ></HeroOrbit>
      <PriceSection
        plans={SMO_PLANS}
        title="SMO Packages"
        subtitle="Best for ranking"
        alwaysExpanded={true}
          currency="USD"   // NEW

        
      ></PriceSection>
      <CTAMarquee></CTAMarquee>
      <UltraFooter></UltraFooter>
    </div>
  );
};

export default SmoPackages;
