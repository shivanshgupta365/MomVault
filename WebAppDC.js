import React, { useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Heart, Lock, BookOpen, Feather, ArrowRight, Quote } from 'lucide-react';

// --- CONFIGURATION & THEMING ---
// These custom styles define the archival, vintage editorial feel.
// We use Playfair Display for elegant serif headings and Lato for warm, readable sans-serif body text.
const customStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,300;0,400;0,700;1,300&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Dancing+Script&display=swap');

  :root {
    --color-cream: #F9F7F3;
    --color-parchment: #F1EFE9;
    --color-charcoal: #2A2925;
    --color-dusty-rose: #9A7B73;
    --color-faded-gold: #C2B28F;
    --color-border: #E6DFD5;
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

  /* Subtle noise texture for that archival paper feel */
  .bg-noise {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: 50;
    opacity: 0.04;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  }

  .editorial-border {
    border: 1px solid var(--color-border);
  }
`;

// --- FRAMER MOTION VARIANTS ---
// Restrained, cinematic animations. No bouncing, no heavy scaling.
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

const slowFade = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: 1.5, ease: "easeInOut" }
    }
};

// --- COMPONENTS ---

const Navigation = () => (
    <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="w-full flex justify-between items-center py-8 px-6 md:px-12 max-w-7xl mx-auto absolute top-0 left-0 right-0 z-40"
    >
        <div className="text-2xl font-serif italic tracking-wide text-[#2A2925]">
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
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

                {/* Text Column */}
                <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="max-w-xl z-10"
                >
                    <motion.p variants={fadeUp} className="text-[#9A7B73] uppercase tracking-[0.2em] text-xs mb-6">
                        A Modern Heirloom
                    </motion.p>
                    <motion.h1 variants={fadeUp} className="font-serif text-5xl md:text-6xl lg:text-7xl leading-[1.1] text-[#2A2925] mb-8">
                        Turn family memories into the most personal Mother’s Day gift.
                    </motion.h1>
                    <motion.p variants={fadeUp} className="text-lg md:text-xl text-gray-600 font-light leading-relaxed mb-12">
                        MomVault helps families collect stories, notes, and moments, transforming them into a timeless tribute page, heartfelt letter, and beautiful digital archive.
                    </motion.p>
                    <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4">
                        <button className="bg-[#2A2925] text-[#F9F7F3] px-8 py-4 text-sm uppercase tracking-widest hover:bg-[#1a1916] transition-colors duration-300 shadow-lg shadow-black/5">
                            Create MomVault
                        </button>
                        <button className="border border-[#E6DFD5] text-[#2A2925] px-8 py-4 text-sm uppercase tracking-widest hover:border-[#2A2925] transition-colors duration-300 bg-[#F1EFE9]/50">
                            View Tribute Demo
                        </button>
                    </motion.div>
                </motion.div>

                {/* Visual Concept Column: Layered Archival Cards */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.5, delay: 0.4, ease: "easeOut" }}
                    className="relative h-[600px] w-full hidden md:block"
                >
                    {/* Back Card: Faded Photo Placeholder */}
                    <motion.div
                        whileHover={{ rotate: -4, scale: 1.02 }}
                        transition={{ duration: 0.6 }}
                        className="absolute top-10 right-20 w-72 h-80 bg-[#E8E4D9] p-4 shadow-xl z-10 rotate-[-6deg] editorial-border"
                    >
                        <div className="w-full h-full bg-[#D5CFC1] opacity-50 mix-blend-multiply flex items-center justify-center">
                            <span className="font-serif italic text-[#8A8476]">Summer, 1998</span>
                        </div>
                    </motion.div>

                    {/* Middle Card: Handwritten Note */}
                    <motion.div
                        whileHover={{ rotate: 8, scale: 1.02 }}
                        transition={{ duration: 0.6 }}
                        className="absolute top-40 left-10 w-80 h-auto bg-[#FDFBF7] p-8 shadow-2xl z-20 rotate-[4deg] editorial-border"
                    >
                        <p className="font-script text-2xl text-[#2A2925] leading-relaxed opacity-80">
                            "I still remember how you used to stay up late, making sure my science project was perfect. You never complained, not once..."
                        </p>
                        <p className="font-serif text-sm text-[#9A7B73] mt-6 italic">— Yours loved family</p>
                    </motion.div>

                    {/* Front Card: The AI Letter Snippet */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        transition={{ duration: 0.6 }}
                        className="absolute bottom-10 right-10 w-80 h-auto bg-white p-10 shadow-2xl z-30 editorial-border"
                    >
                        <Quote className="w-6 h-6 text-[#C2B28F] mb-6 opacity-50" />
                        <h3 className="font-serif text-xl text-[#2A2925] mb-4">The Tapestry of You</h3>
                        <p className="text-sm text-gray-500 font-light leading-relaxed mb-6 line-clamp-4">
                            Looking across the decades of memories shared by everyone, a single truth emerges: your quiet strength has been the foundation of this family. From the mornings in the old kitchen to...
                        </p>
                        <div className="w-12 h-[1px] bg-[#C2B28F]"></div>
                    </motion.div>
                </motion.div>

            </div>
        </section>
    );
};

const EmotionalProof = () => {
    return (
        <section className="py-32 px-6 md:px-12 bg-[#F1EFE9] relative">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={fadeUp}
                    className="text-center max-w-3xl mx-auto mb-24"
                >
                    <Feather className="w-6 h-6 mx-auto text-[#9A7B73] mb-6" />
                    <h2 className="font-serif text-4xl md:text-5xl text-[#2A2925] mb-8">
                        Not a folder of photos.<br />A woven narrative.
                    </h2>
                    <p className="text-lg text-gray-600 font-light leading-relaxed">
                        We move beyond standard photo albums. MomVault takes scattered fragments—funny anecdotes, old polaroids, quiet sacrifices—and curates them into an elegant, editorial-quality tribute.
                    </p>
                </motion.div>

                {/* Editorial Grid instead of Bento Boxes */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={fadeUp}
                        className="md:col-span-5 bg-[#F9F7F3] p-12 editorial-border"
                    >
                        <h3 className="font-serif text-2xl mb-4 text-[#2A2925]">The AI Tribute Letter</h3>
                        <p className="text-gray-500 font-light leading-relaxed mb-8">
                            Our intelligence gently reads the memories your family provides, finding the recurring themes of her life to ghostwrite a breathtaking, deeply personal letter.
                        </p>
                        <div className="pl-6 border-l-2 border-[#C2B28F] italic font-serif text-gray-600 text-lg">
                            "We noticed that in almost every story, you are the one ensuring others are fed before you sit down..."
                        </div>
                    </motion.div>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={fadeUp}
                        transition={{ delay: 0.2 }}
                        className="md:col-span-7 bg-[#2A2925] p-12 text-[#F9F7F3] shadow-2xl"
                    >
                        <h3 className="font-serif text-2xl mb-4">The Memory Timeline</h3>
                        <p className="text-gray-400 font-light leading-relaxed mb-12 max-w-lg">
                            A cinematic, chronological journey through the moments that define her, presented like a museum exhibit of her life.
                        </p>

                        {/* Minimal Timeline Visual */}
                        <div className="relative border-l border-[#4A4945] pl-8 pb-8">
                            <div className="absolute w-2 h-2 bg-[#C2B28F] rounded-full -left-[4.5px] top-2"></div>
                            <p className="text-[#C2B28F] font-serif text-sm mb-2">1984</p>
                            <p className="text-gray-300 font-light text-sm">The tiny apartment in Chicago where it all began.</p>
                        </div>
                        <div className="relative border-l border-[#4A4945] pl-8 pb-2">
                            <div className="absolute w-2 h-2 bg-[#C2B28F] rounded-full -left-[4.5px] top-2"></div>
                            <p className="text-[#C2B28F] font-serif text-sm mb-2">1992</p>
                            <p className="text-gray-300 font-light text-sm">Teaching us how to ride bikes in the rain.</p>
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
        <section className="py-32 px-6 md:px-12 bg-[#F9F7F3]">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={fadeUp}
                    className="mb-20 text-center"
                >
                    <h2 className="font-serif text-4xl text-[#2A2925] mb-6">How It Unfolds</h2>
                    <div className="w-16 h-[1px] bg-[#9A7B73] mx-auto"></div>
                </motion.div>

                <div className="relative">
                    {/* Connecting Line */}
                    <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-[1px] bg-[#E6DFD5] -translate-x-1/2"></div>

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
                            {/* Timeline Dot */}
                            <div className="absolute left-6 md:left-1/2 w-4 h-4 bg-[#F9F7F3] border border-[#9A7B73] rounded-full -translate-x-1/2 z-10"></div>

                            <div className={`w-full md:w-1/2 pl-16 md:pl-0 ${index % 2 === 0 ? 'md:pl-16' : 'md:pr-16 md:text-right'}`}>
                                <span className="font-serif italic text-[#C2B28F] text-2xl block mb-4">{step.num}</span>
                                <h3 className="font-serif text-2xl text-[#2A2925] mb-4">{step.title}</h3>
                                <p className="text-gray-500 font-light leading-relaxed">{step.desc}</p>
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
            {/* Decorative large serif text in background */}
            <div className="absolute top-0 right-0 text-[20vw] font-serif text-[#F9F7F3] leading-none pointer-events-none select-none -translate-y-1/4 translate-x-1/4 italic">
                Love
            </div>

            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center relative z-10">
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                    variants={fadeUp}
                >
                    <img
                        src="data:image/svg+xml,%3Csvg viewBox='0 0 600 800' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='100%25' height='100%25' fill='%23F1EFE9'/%3E%3Ccircle cx='300' cy='400' r='150' fill='%23E8E4D9'/%3E%3Cpath d='M250 350 L350 450 M350 350 L250 450' stroke='%23D5CFC1' stroke-width='2'/%3E%3C/svg%3E"
                        alt="Abstract visual representing human connection"
                        className="w-full h-auto object-cover editorial-border shadow-sm p-4 bg-white"
                    />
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
                    <motion.p variants={fadeUp} className="text-lg text-gray-600 font-light leading-relaxed mb-8">
                        Our technology doesn't just display text; it listens to your family's collective voice. It identifies the recurring qualities—her fierce protectiveness, her quiet humor, the specific way she makes a house a home.
                    </motion.p>
                    <motion.p variants={fadeUp} className="text-lg text-gray-600 font-light leading-relaxed mb-12">
                        The result is a structured narrative that feels profoundly human, highlighting exactly why she is loved, backed by the stories of those who love her.
                    </motion.p>

                    <motion.div variants={fadeUp} className="flex items-center space-x-4 text-[#9A7B73] font-serif italic">
                        <Heart className="w-5 h-5" />
                        <span>Structured with empathy, not algorithms.</span>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
};

const TrustSection = () => {
    return (
        <section className="py-24 px-6 md:px-12 bg-[#2A2925] text-[#F9F7F3] text-center">
            <div className="max-w-3xl mx-auto flex flex-col items-center">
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
        <section className="py-40 px-6 md:px-12 bg-[#F9F7F3] flex flex-col items-center justify-center text-center relative">
            <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="max-w-2xl mx-auto"
            >
                <h2 className="font-serif text-5xl md:text-6xl text-[#2A2925] mb-8">
                    Begin her archive.
                </h2>
                <p className="text-xl text-gray-600 font-light mb-12">
                    Start gathering the memories today. Build a tribute she will return to for the rest of her life.
                </p>
                <button className="bg-[#2A2925] text-[#F9F7F3] px-10 py-5 text-sm uppercase tracking-widest hover:bg-[#1a1916] transition-colors duration-300 flex items-center justify-center mx-auto group">
                    Create MomVault
                    <ArrowRight className="w-4 h-4 ml-3 group-hover:translate-x-1 transition-transform duration-300" />
                </button>
            </motion.div>

            <div className="absolute bottom-8 text-xs text-gray-400 font-light tracking-wider uppercase">
                © {new Date().getFullYear()} MomVault. A Memory-Native Studio.
            </div>
        </section>
    );
};

// --- MAIN APP COMPONENT ---
export default function MomVaultLandingPage() {
    // Ensure we mount at the top of the page
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="relative min-h-screen bg-[#F9F7F3] selection:bg-[#E6DFD5] selection:text-[#2A2925]">
            {/* Injecting the custom archival styles and fonts */}
            <style dangerouslySetInnerHTML={{ __html: customStyles }} />

            {/* Global Noise Overlay */}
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