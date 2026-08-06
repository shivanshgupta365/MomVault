"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";

const previewItems = [
  {
    title: "AI Tribute Letter",
    body: "A warm, memory-grounded letter generated from real family stories.",
  },
  {
    title: "Life Timeline",
    body: "Moments organized by years, places, and life phases for a readable legacy flow.",
  },
  {
    title: "Qualities and Values",
    body: "Recurring strengths and lessons surfaced across contributors and memory types.",
  },
];

const steps = ["Add memories", "Invite family", "Generate insights", "Share tribute"];

const shellVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export function LandingPage() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.main className="page-shell" variants={shellVariants} initial="hidden" animate="visible">
      <motion.section className="hero-panel hero-panel-fancy" variants={sectionVariants}>
        <motion.div
          aria-hidden
          className="hero-orb hero-orb-one"
          animate={reduceMotion ? undefined : { x: [0, 20, -16, 0], y: [0, -12, 10, 0], scale: [1, 1.06, 0.98, 1] }}
          transition={reduceMotion ? undefined : { duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="hero-orb hero-orb-two"
          animate={reduceMotion ? undefined : { x: [0, -18, 16, 0], y: [0, 16, -10, 0], rotate: [0, 6, -5, 0] }}
          transition={reduceMotion ? undefined : { duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.p className="eyebrow" variants={itemVariants}>
          Mother&apos;s Day Memory Vault
        </motion.p>
        <motion.h1 className="display mt-5 max-w-3xl text-balance text-5xl md:text-7xl" variants={itemVariants}>
          Create a mother&apos;s tribute your family can keep forever.
        </motion.h1>
        <motion.p className="mt-6 max-w-2xl text-lg leading-relaxed text-stone-700 md:text-xl" variants={itemVariants}>
          MomVault helps families collect memories, stories, photos, and lessons, then transforms them into a
          beautiful tribute page, heartfelt letter, timeline, and reflective archive.
        </motion.p>
        <motion.div className="mt-10 flex flex-wrap gap-4" variants={itemVariants}>
          <motion.div whileHover={reduceMotion ? undefined : { y: -3, scale: 1.01 }} whileTap={reduceMotion ? undefined : { scale: 0.99 }}>
            <Link href="/create" className="btn-primary">
              Create MomVault
            </Link>
          </motion.div>
          <motion.div whileHover={reduceMotion ? undefined : { y: -3, scale: 1.01 }} whileTap={reduceMotion ? undefined : { scale: 0.99 }}>
            <Link href="/vault/demo-momvault" className="btn-secondary">
              View Demo Tribute
            </Link>
          </motion.div>
        </motion.div>
      </motion.section>

      <motion.section className="content-section" variants={sectionVariants} viewport={{ once: true, amount: 0.25 }} whileInView="visible" initial="hidden">
        <motion.p className="eyebrow" variants={itemVariants}>
          How It Works
        </motion.p>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {steps.map((item, index) => (
            <motion.article
              key={item}
              className="soft-card"
              variants={itemVariants}
              whileHover={reduceMotion ? undefined : { y: -6, boxShadow: "0 20px 48px rgba(119, 96, 77, 0.14)" }}
              transition={{ duration: 0.25 }}
            >
              <span className="text-sm text-rose-700">Step {index + 1}</span>
              <h3 className="mt-2 text-xl font-semibold text-stone-900">{item}</h3>
            </motion.article>
          ))}
        </div>
      </motion.section>

      <motion.section className="content-section" variants={sectionVariants} viewport={{ once: true, amount: 0.25 }} whileInView="visible" initial="hidden">
        <motion.p className="eyebrow" variants={itemVariants}>
          Sample Outputs
        </motion.p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {previewItems.map((item) => (
            <motion.article
              key={item.title}
              className="soft-card h-full"
              variants={itemVariants}
              whileHover={reduceMotion ? undefined : { y: -8, scale: 1.01, boxShadow: "0 20px 52px rgba(119, 96, 77, 0.16)" }}
              transition={{ duration: 0.25 }}
            >
              <h3 className="text-xl font-semibold text-stone-900">{item.title}</h3>
              <p className="mt-3 text-stone-600">{item.body}</p>
            </motion.article>
          ))}
        </div>
      </motion.section>

      <motion.section className="content-section" variants={sectionVariants}>
        <motion.p className="eyebrow" variants={itemVariants}>
          Privacy
        </motion.p>
        <motion.div className="soft-card mt-6" variants={itemVariants} whileHover={reduceMotion ? undefined : { y: -4 }} transition={{ duration: 0.2 }}>
          <h3 className="text-2xl font-semibold text-stone-900">Private by default. Share only by link.</h3>
          <p className="mt-3 text-stone-600">
            Your family vault stays private unless you explicitly enable link sharing. MomVault is designed for
            intimate storytelling, not public social feeds.
          </p>
        </motion.div>
      </motion.section>
    </motion.main>
  );
}
