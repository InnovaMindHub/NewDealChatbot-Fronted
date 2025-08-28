import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-image.jpg";
import cssIpresIcon from "@/assets/css-ipres-icon.svg";

const HeroSection = () => {
  const navigate = useNavigate();
  return (
    <section className="relative min-h-[600px] bg-gradient-to-r from-gray-50 to-gray-100 overflow-hidden">
      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[500px]">
          {/* Left Content */}
          <div className="space-y-6">
            <div className="text-css-red font-medium text-lg">
              Simple, rapide et Sécurisé
            </div>
            
            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 leading-tight">
              Paiement en ligne{" "}
              <span className="block">CSS/IPRES</span>
            </h1>
            
            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Button className="bg-css-blue hover:bg-css-blue-dark text-white px-8 py-6 text-lg group">
                EN SAVOIR PLUS
                <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button 
                onClick={() => navigate('/chat')}
                variant="outline" 
                className="border-css-orange text-css-orange hover:bg-css-orange hover:text-white px-8 py-6 text-lg group"
              >
                Discuter avec notre IA
                <img src={cssIpresIcon} alt="IA CSS-IPRES" className="ml-2 h-5 w-5 group-hover:scale-110 transition-transform" />
              </Button>
            </div>
          </div>
          
          {/* Right Image */}
          <div className="relative">
            <div className="relative z-10">
              <img 
                src={heroImage} 
                alt="Femme souriante avec ordinateur portable"
                className="w-full h-auto rounded-lg shadow-2xl"
              />
            </div>
            
            {/* Decorative Elements */}
            <div className="absolute -top-4 -right-4 w-24 h-24 bg-css-orange/20 rounded-full blur-xl"></div>
            <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-css-red/20 rounded-full blur-xl"></div>
          </div>
        </div>
        
        {/* Carousel Indicators */}
        <div className="flex justify-center mt-12 gap-2">
          <div className="w-3 h-3 bg-css-orange rounded-full"></div>
          <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
          <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
          <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;