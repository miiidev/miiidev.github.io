import { motion } from 'framer-motion';
import { personalInfo } from '../data';
import { skillsContainerVariants as containerVariants, skillsItemVariants as itemVariants } from '../utils/animations';
import SectionHeading from './SectionHeading';

export default function SkillsSection() {
  return (
    <motion.section
      id="skills"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15, margin: '-100px' }}
      className="py-12"
    >
      <motion.div variants={itemVariants}>
        <SectionHeading>Skills</SectionHeading>
      </motion.div>
      <div className="max-w-3xl border border-edge rounded-lg overflow-hidden">
        {personalInfo.skills.map((group, gi) => (
          <motion.div
            key={group.domain}
            variants={itemVariants}
            className={`flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 px-6 py-6 sm:py-7 ${gi !== personalInfo.skills.length - 1 ? 'border-b border-edge' : ''}`}
          >
            <span className="font-mono text-xs font-bold tracking-wider text-dim uppercase sm:w-[148px] shrink-0">
              {group.domain}
            </span>
            <div className="flex flex-wrap gap-3">
              {group.items.map((skill) => {
                const hex = skill.color.replace('#', '');
                const isPython = skill.name.toLowerCase() === 'python';
                const realSrc = isPython
                  ? 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg'
                  : `https://cdn.simpleicons.org/${skill.icon}/${hex}`;
                return (
                  <span
                    key={skill.name}
                    className="group inline-flex items-center gap-2.5 px-4 py-2.5 rounded-sm bg-surface border border-edge font-mono text-sm font-bold text-copy transition-colors duration-200 hover:border-accent/40 hover:bg-accent/10 hover:text-accent"
                  >
                    <span className="relative w-5 h-5 shrink-0 block">
                      <img
                        src={realSrc}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-5 h-5 object-contain"
                      />
                      <img
                        src={realSrc}
                        alt=""
                        aria-hidden="true"
                        className="skill-icon-mask absolute inset-0 w-5 h-5 object-contain"
                      />
                    </span>
                    {skill.name}
                  </span>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
