import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { achievements } from '../data';
import { softContainerVariants as containerVariants, softItemVariants as itemVariants } from '../utils/animations';
import SectionHeading from './SectionHeading';

export default function AchievementsSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <motion.section
      id="achievements"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15, margin: '-100px' }}
      className="py-12"
    >
      <motion.div variants={itemVariants}>
        <SectionHeading>Achievements</SectionHeading>
      </motion.div>
      <div className="max-w-3xl border-l-[1.5px] border-edge">
        {achievements.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <motion.div
              key={i}
              variants={itemVariants}
              className="relative pl-6 sm:pl-8 border-b border-edge last:border-0"
            >
              <span className="absolute left-0 -translate-x-1/2 ml-[0.75px] top-5 h-1.5 w-1.5 rounded-sm bg-accent/60" aria-hidden="true" />
              <button
                onClick={() => setOpenIndex(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="w-full flex items-start gap-4 py-5 text-left group"
              >
                <span className="font-mono text-xs font-bold text-accent shrink-0 mt-0.5">{item.year}</span>
                <span className="flex-1 min-w-0">
                  <span className="text-base font-bold text-copy group-hover:text-accent transition-colors block">
                    {item.title}
                  </span>
                </span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`text-dim group-hover:text-accent shrink-0 mt-1 transition-transform duration-200 ${isOpen ? 'rotate-90 text-accent' : ''}`}
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="pb-5 pl-[52px] text-sm text-muted leading-relaxed">
                      {item.description}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
