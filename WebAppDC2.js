import React, { useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Heart, Lock, BookOpen, Feather, ArrowRight, Quote, Video } from 'lucide-react';

// --- CONFIGURATION & THEMING ---
// Added VT323 for authentic 90s camcorder timestamps, alongside our premium editorial fonts.
const customStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,300;0,400;0,700;1,300&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Dancing+Script&family=VT323&display=swap');

  :root {
    --color-cream: #F4EFE6;
    --color-parchment: #EAE3D5;
    --color-charcoal: #2A2925;
    --color-dusty-rose: #9A7B73;
    --color-faded-gold: #C2B28F;
    --color-border: #D8D0C1;
    --color-camcorder: #FF9D00;
  }

  body {
    background-color: var(--color-cream);
    color: var(--color-charcoal);
    font-family: 'Lato', sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  h1, h2, h3, h4, .font-serif {
    font-family: 'Playfair Display', serif;
  }

  .font-script {
    font-family: 'Dancing Script', cursive;
  }

  .font-camcorder {
    font-family: 'VT323', monospace;
    color: var(--color-camcorder);
    text-shadow: 1px 1px 2px rgba(255, 157, 0, 0.4);
    letter-spacing: 2px;
  }

  /* 90s Film & VHS Textures */
  .bg-noise {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: 50;
    opacity: 0.06;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  }

  .vhs-scanlines {
    background: linear-gradient(
      rgba(18, 16, 16, 0) 50%, 
      rgba(0, 0, 0, 0.05) 50%
    );
    background-size: 100% 4px;
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  .polaroid-frame {
    background: #FAFAFA;
    padding: 12px 12px 45px 12px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.15), inset 0 0 2px rgba(0,0,0,0.05);
  }

  .tape-strip {
    background: rgba(255, 255, 255, 0.5);
    border: 1px solid rgba(0,0,0,0.05);
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    width: 80px;
    height: 25px;
    position: absolute;
    top: -10px;
    left: 50%;
    transform: translateX(-50%) rotate(-3deg);
    z-index: 10;
  }

  .editorial-border {
    border: 1px solid var(--color-border);
  }
`;

// --- FRAMER MOTION VARIANTS ---
const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 1, ease: [0.25, 0.1, 0.25, 1] }
    }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.2, delayChildren: 0.1 }
    }
};

// New 90s Authentic Animations
const vhsFlicker = {
    hidden: { opacity: 0 },
    visible: {
        opacity: [0, 0.8, 0.3, 1, 0.6, 1],
        transition: { duration: 0.8, times: [0, 0.2, 0.4, 0.6, 0.8, 1] }
    }
};

const polaroidDrop = (customDelay, customRotate) => ({
    hidden: { opacity: 0, scale: 1.1, y: -40, rotate: customRotate - 10 },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        rotate: customRotate,
        transition: {
            type: "spring",
            stiffness: 70,
            damping: 15,
            delay: customDelay
        }
    }
});

const slideRight = {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: "easeOut" } }
};

// --- COMPONENTS ---

const Navigation = () => (
    <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="w-full flex justify-between items-center py-8 px-6 md:px-12 max-w-7xl mx-auto absolute top-0 left-0 right-0 z-40"
    >
        <div className="text-2xl font-serif italic tracking-wide text-[#2A2925] flex items-center gap-2">
            <Video className="w-5 h-5 text-[#9A7B73]" />
            MomVault.
        </div>
        <div className="flex items-center space-x-6">
            <button className="hidden md:block text-sm uppercase tracking-widest text-[#9A7B73] hover:text-[#2A2925] transition-colors duration-300">
                Demo
            </button>
            <button className="border border-[#2A2925] text-[#2A2925] px-6 py-2.5 text-sm uppercase tracking-widest hover:bg-[#2A2925] hover:text-[#F9F7F3] transition-all duration-500">
                Start Vault
            </button>
        </div>
    </motion.nav>
);

const Hero = () => {
    return (
        <section className="relative min-h-screen flex items-center justify-center pt-32 pb-20 px-6 md:px-12 overflow-hidden">
            {/* Subtle light leak gradient background for film feel */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(194,178,143,0.15),transparent_40%)] pointer-events-none" />

            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

                {/* Text Column */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="max-w-xl z-10"
                >
                    <motion.div variants={vhsFlicker} className="flex items-center gap-2 mb-6">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                        <p className="font-camcorder text-lg">REC • A MODERN HEIRLOOM</p>
                    </motion.div>

                    <motion.h1 variants={fadeUp} className="font-serif text-5xl md:text-6xl lg:text-7xl leading-[1.1] text-[#2A2925] mb-8">
                        Turn family memories into the most personal Mother’s Day gift.
                    </motion.h1>
                    <motion.p variants={fadeUp} className="text-lg md:text-xl text-gray-700 font-light leading-relaxed mb-12">
                        MomVault helps families collect stories, notes, and moments, transforming them into a timeless tribute page, heartfelt letter, and beautiful digital archive.
                    </motion.p>
                    <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4">
                        <button className="bg-[#2A2925] text-[#F9F7F3] px-8 py-4 text-sm uppercase tracking-widest hover:bg-[#1a1916] transition-colors duration-300 shadow-lg shadow-black/5">
                            Create MomVault
                        </button>
                        <button className="border border-[#D8D0C1] text-[#2A2925] px-8 py-4 text-sm uppercase tracking-widest hover:border-[#2A2925] transition-colors duration-300 bg-[#EAE3D5]/50 backdrop-blur-sm">
                            View Tribute Demo
                        </button>
                    </motion.div>
                </motion.div>

                {/* Visual Concept Column: Analog Media Layering */}
                <div className="relative h-[600px] w-full hidden md:block perspective-1000">

                    {/* Back Card: 90s Camcorder Polaroid */}
                    <motion.div
                        variants={polaroidDrop(0.2, -6)}
                        initial="hidden"
                        animate="visible"
                        whileHover={{ rotate: -2, scale: 1.05 }}
                        className="absolute top-5 right-12 w-72 h-[340px] polaroid-frame z-10 origin-bottom-right"
                    >
                        <div className="w-full h-full bg-[#3B3A36] relative overflow-hidden flex items-end p-3">
                            <div className="vhs-scanlines" />
                            {/* Simulated photo content */}
                            <div className="absolute inset-0 opacity-40" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")` }} />

                            <div className="relative z-10 w-full flex justify-between items-center mix-blend-screen">
                                <span className="font-camcorder text-xl tracking-widest">▶ PLAY</span>
                                <span className="font-camcorder text-xl">OCT 14 1998</span>
                            </div>
                        </div>
                        <p className="font-script text-center mt-4 text-[#8A8476] text-xl">Summer Roadtrip</p>
                    </motion.div>

                    {/* Middle Card: Taped Handwritten Note */}
                    <motion.div
                        variants={polaroidDrop(0.5, 4)}
                        initial="hidden"
                        animate="visible"
                        whileHover={{ rotate: 6, scale: 1.05 }}
                        className="absolute top-44 left-4 w-80 h-auto bg-[#FDFBF7] p-8 shadow-2xl z-20 origin-top-left"
                    >
                        <div className="tape-strip" />
                        <p className="font-script text-3xl text-[#2A2925] leading-relaxed opacity-85 mt-2">
                            "I still remember how you used to stay up late, making sure my science project was perfect. You never complained, not once..."
                        </p>
                        <p className="font-serif text-sm text-[#9A7B73] mt-6 italic text-right">— Yours loved family</p>
                    </motion.div>

                    {/* Front Card: The AI Letter Snippet (Modern element layered on top) */}
                    <motion.div
                        variants={polaroidDrop(0.8, -2)}
                        initial="hidden"
                        animate="visible"
                        whileHover={{ y: -10 }}
                        className="absolute bottom-4 right-20 w-80 h-auto bg-[#FAF8F5] p-10 shadow-[0_20px_40px_rgba(0,0,0,0.12)] z-30 editorial-border border-white"
                    >
                        <Quote className="w-5 h-5 text-[#C2B28F] mb-5 opacity-60" />
                        <h3 className="font-serif text-xl text-[#2A2925] mb-3">The Tapestry of You</h3>
                        <p className="text-sm text-gray-600 font-light leading-relaxed mb-6 line-clamp-4">
                            Looking across the decades of memories shared by everyone, a single truth emerges: your quiet strength has been the foundation of this family. From the mornings in the old kitchen to...
                        </p>
                        <div className="w-16 h-[1px] bg-[#D8D0C1]"></div>
                    </motion.div>
                </div>

            </div>
        </section>
    );
};

const EmotionalProof = () => {
    return (
        <section className="py-32 px-6 md:px-12 bg-[#EAE3D5] relative overflow-hidden">
            <div className="absolute inset-0 vhs-scanlines opacity-30" />

            <div className="max-w-7xl mx-auto relative z-10">
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={fadeUp}
                    className="text-center max-w-3xl mx-auto mb-24"
                >
                    <div className="w-12 h-12 rounded-full border border-[#9A7B73] mx-auto flex items-center justify-center mb-6 bg-[#F4EFE6]">
                        <Feather className="w-5 h-5 text-[#9A7B73]" />
                    </div>
                    <h2 className="font-serif text-4xl md:text-5xl text-[#2A2925] mb-8">
                        Not a folder of photos.<br />A woven narrative.
                    </h2>
                    <p className="text-lg text-gray-700 font-light leading-relaxed">
                        We move beyond standard photo albums. MomVault takes scattered fragments—funny anecdotes, old polaroids, quiet sacrifices—and curates them into an elegant, editorial-quality tribute.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={fadeUp}
                        className="md:col-span-5 bg-[#F4EFE6] p-12 editorial-border relative"
                    >
                        <div className="tape-strip top-[-12px] left-8 transform rotate-2 w-16" />
                        <h3 className="font-serif text-2xl mb-4 text-[#2A2925]">The AI Tribute Letter</h3>
                        <p className="text-gray-600 font-light leading-relaxed mb-8">
                            Our intelligence gently reads the memories your family provides, finding the recurring themes of her life to ghostwrite a breathtaking, deeply personal letter.
                        </p>
                        <div className="pl-6 border-l-2 border-[#C2B28F] bg-white/40 p-4 font-serif text-gray-700 text-lg shadow-sm">
                            <span className="italic">"We noticed that in almost every story, you are the one ensuring others are fed before you sit down..."</span>
                        </div>
                    </motion.div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={staggerContainer}
                        className="md:col-span-7 bg-[#2A2925] p-12 text-[#F9F7F3] shadow-2xl relative overflow-hidden"
                    >
                        <div className="absolute right-0 top-0 w-32 h-full opacity-10 flex flex-col justify-between py-4 pointer-events-none">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="w-8 h-6 border-2 border-white rounded-sm ml-auto mr-4" />
                            ))}
                        </div>

                        <motion.h3 variants={slideRight} className="font-serif text-2xl mb-4">The Memory Timeline</motion.h3>
                        <motion.p variants={slideRight} className="text-gray-400 font-light leading-relaxed mb-12 max-w-lg">
                            A cinematic, chronological journey through the moments that define her, presented like a museum exhibit of her life.
                        </motion.p>

                        <div className="space-y-8">
                            <motion.div variants={slideRight} className="relative border-l border-[#4A4945] pl-8 pb-2 group">
                                <div className="absolute w-2 h-2 bg-[#FF9D00] rounded-full -left-[4.5px] top-1 group-hover:scale-150 transition-transform shadow-[0_0_8px_#FF9D00]"></div>
                                <p className="font-camcorder text-xl mb-1 opacity-90">1984</p>
                                <p className="text-gray-300 font-light text-sm">The tiny apartment in Chicago where it all began.</p>
                            </motion.div>
                            <motion.div variants={slideRight} className="relative border-l border-[#4A4945] pl-8 pb-2 group">
                                <div className="absolute w-2 h-2 bg-[#FF9D00] rounded-full -left-[4.5px] top-1 group-hover:scale-150 transition-transform shadow-[0_0_8px_#FF9D00]"></div>
                                <p className="font-camcorder text-xl mb-1 opacity-90">1992</p>
                                <p className="text-gray-300 font-light text-sm">Teaching us how to ride bikes in the rain.</p>
                            </motion.div>
                        </div>
                    </motion.div>

                </div>
            </div>
        </section>
    );
};

const HowItWorks = () => {
    const steps = [
        { num: "I", title: "Open the Vault", desc: "Start a private vault dedicated to your mother." },
        { num: "II", title: "Invite the Family", desc: "Share a private link. Siblings, aunts, and grandchildren can add stories without needing an account." },
        { num: "III", title: "Let the Threads Connect", desc: "MomVault gently organizes the memories, identifying her core qualities and weaving a cohesive narrative." },
        { num: "IV", title: "Present the Archive", desc: "On Mother's Day, unveil a breathtaking digital space designed to make her feel profoundly seen." }
    ];

    return (
        <section className="py-32 px-6 md:px-12 bg-[#F4EFE6]">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={vhsFlicker}
                    className="mb-20 text-center"
                >
                    <h2 className="font-serif text-4xl text-[#2A2925] mb-6">How It Unfolds</h2>
                    <div className="w-16 h-[1px] bg-[#9A7B73] mx-auto"></div>
                </motion.div>

                <div className="relative">
                    {/* Connecting Line */}
                    <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-[1px] bg-[#D8D0C1] -translate-x-1/2"></div>

                    {steps.map((step, index) => (
                        <motion.div
                            key={index}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: "-50px" }}
                            variants={fadeUp}
                            className={`relative flex flex-col md:flex-row items-center mb-24 last:mb-0 ${index % 2 === 0 ? 'md:flex-row-reverse' : ''
                                }`}
                        >
                            <div className="absolute left-6 md:left-1/2 w-4 h-4 bg-[#F4EFE6] border border-[#9A7B73] rounded-full -translate-x-1/2 z-10"></div>

                            <div className={`w-full md:w-1/2 pl-16 md:pl-0 ${index % 2 === 0 ? 'md:pl-16' : 'md:pr-16 md:text-right'}`}>
                                <span className="font-serif italic text-[#C2B28F] text-2xl block mb-4">{step.num}</span>
                                <h3 className="font-serif text-2xl text-[#2A2925] mb-4">{step.title}</h3>
                                <p className="text-gray-600 font-light leading-relaxed">{step.desc}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

const PersonalTouch = () => {
    return (
        <section className="py-32 px-6 md:px-12 bg-white relative overflow-hidden">
            <div className="absolute top-0 right-0 text-[18vw] font-serif text-[#F4EFE6] leading-none pointer-events-none select-none -translate-y-1/4 translate-x-1/4 italic opacity-50">
                Record
            </div>

            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center relative z-10">
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={polaroidDrop(0.1, -2)}
                >
                    {/* Film Slide Abstract Representation */}
                    <div className="w-full h-auto bg-[#1A1A1A] p-6 shadow-2xl relative">
                        <div className="absolute left-2 top-0 bottom-0 w-4 flex flex-col justify-around">
                            {[...Array(12)].map((_, i) => <div key={i} className="w-full h-3 bg-white opacity-80 rounded-sm" />)}
                        </div>
                        <div className="absolute right-2 top-0 bottom-0 w-4 flex flex-col justify-around">
                            {[...Array(12)].map((_, i) => <div key={i} className="w-full h-3 bg-white opacity-80 rounded-sm" />)}
                        </div>
                        <div className="mx-8 bg-[#EAE3D5] aspect-[4/3] flex items-center justify-center relative overflow-hidden vhs-scanlines">
                            <div className="absolute inset-0 bg-[#3B3A36] opacity-10"></div>
                            <div className="w-32 h-32 rounded-full border-2 border-[#9A7B73] opacity-20 absolute -top-10 -left-10"></div>
                            <div className="w-40 h-40 rounded-full border-2 border-[#C2B28F] opacity-30 absolute -bottom-16 -right-10"></div>
                            <span className="font-camcorder text-2xl text-black/40 z-10 absolute bottom-4 right-4 tracking-widest">MEMORIES</span>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={staggerContainer}
                >
                    <motion.h2 variants={fadeUp} className="font-serif text-4xl md:text-5xl text-[#2A2925] mb-8 leading-tight">
                        Finding the themes <br /> of her life.
                    </motion.h2>
                    <motion.p variants={fadeUp} className="text-lg text-gray-700 font-light leading-relaxed mb-8">
                        Our technology doesn't just display text; it listens to your family's collective voice. It identifies the recurring qualities—her fierce protectiveness, her quiet humor, the specific way she makes a house a home.
                    </motion.p>
                    <motion.p variants={fadeUp} className="text-lg text-gray-700 font-light leading-relaxed mb-12">
                        The result is a structured narrative that feels profoundly human, highlighting exactly why she is loved, backed by the stories of those who love her.
                    </motion.p>

                    <motion.div variants={vhsFlicker} className="flex items-center space-x-4 text-[#9A7B73] font-serif italic bg-[#F4EFE6] inline-flex p-3 pr-6 border border-[#D8D0C1]">
                        <Heart className="w-5 h-5 fill-current" />
                        <span>Structured with empathy, not algorithms.</span>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
};

const TrustSection = () => {
    return (
        <section className="py-24 px-6 md:px-12 bg-[#2A2925] text-[#F9F7F3] text-center relative overflow-hidden">
            <div className="absolute inset-0 vhs-scanlines opacity-20 pointer-events-none" />
            <div className="max-w-3xl mx-auto flex flex-col items-center relative z-10">
                <Lock className="w-8 h-8 text-[#C2B28F] mb-8" strokeWidth={1.5} />
                <h2 className="font-serif text-3xl mb-6">Your family's stories, safely kept.</h2>
                <p className="text-gray-400 font-light leading-relaxed max-w-xl">
                    MomVault is private by design. Archives are unlisted, hidden from search engines, and only accessible via a secure link shared exclusively with your family. We never sell your data or train public AI models on your private memories.
                </p>
            </div>
        </section>
    );
};

const FooterCTA = () => {
    return (
        <section className="py-40 px-6 md:px-12 bg-[#EAE3D5] flex flex-col items-center justify-center text-center relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.4),transparent_70%)] pointer-events-none" />

            <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="max-w-2xl mx-auto relative z-10"
            >
                <motion.div variants={vhsFlicker} className="font-camcorder text-xl mb-6 flex justify-center gap-4">
                    <span>PAUSE</span> <span>||</span>
                </motion.div>
                <h2 className="font-serif text-5xl md:text-6xl text-[#2A2925] mb-8">
                    Begin her archive.
                </h2>
                <p className="text-xl text-gray-700 font-light mb-12">
                    Start gathering the memories today. Build a tribute she will return to for the rest of her life.
                </p>
                <button className="bg-[#2A2925] text-[#F9F7F3] px-10 py-5 text-sm uppercase tracking-widest hover:bg-[#1a1916] transition-colors duration-300 flex items-center justify-center mx-auto group shadow-xl">
                    Create MomVault
                    <ArrowRight className="w-4 h-4 ml-3 group-hover:translate-x-1 transition-transform duration-300" />
                </button>
            </motion.div>

            <div className="absolute bottom-8 text-xs text-gray-500 font-light tracking-wider uppercase font-camcorder">
                © {new Date().getFullYear()} MomVault / CH-01
            </div>
        </section>
    );
};

// --- MAIN APP COMPONENT ---
export default function MomVaultLandingPage() {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="relative min-h-screen bg-[#F4EFE6] selection:bg-[#D8D0C1] selection:text-[#2A2925] overflow-x-hidden">
            <style dangerouslySetInnerHTML={{ __html: customStyles }} />
            <div className="bg-noise" />

            <Navigation />

            <main>
                <Hero />
                <EmotionalProof />
                <HowItWorks />
                <PersonalTouch />
                <TrustSection />
                <FooterCTA />
            </main>
        </div>
    );
}