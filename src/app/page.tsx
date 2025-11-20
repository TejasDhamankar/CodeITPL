// src/app/page.tsx (New Structure)
import { Header } from "@/components/Header";
import HeroGooey from "@/components/HeroGooey";
// import ScrollShowcase from "@/components/ScrollShowcase"; // <-- REMOVED
import PinnedScrollSequence from "@/components/PinnedScrollSequence"; // <-- NEW IMPORT
import Testimonials from "@/components/Testimonials";
import Questions from "@/components/Questions";
import Address from "@/components/address";
import Footer from "@/components/footer";
import ParallaxTransition from "@/components/ParallaxTransition";


export default function Home() {
    return (
        <main className="bg-white">
            <Header /> 

            {/* -------------------------------------------
                1. HERO SECTION (Self-pinning, Full-screen)
                The Hero component handles its own GSAP pinning.
            -------------------------------------------- */}
            <HeroGooey />      

            {/* -------------------------------------------
                2. PINNED SCROLL SEQUENCE (The Main Animation)
                This section creates the long, controlled scroll effect.
            -------------------------------------------- */}
                <PinnedScrollSequence /> 
        
            
            {/* -------------------------------------------
                3. REST OF PAGE CONTENT (Follows the pin)
            -------------------------------------------- */}
            <div className="relative z-10 bg-white">
                <Testimonials />
                <Questions />
                <Address />
                <Footer />
            </div>
        </main>
    );
}