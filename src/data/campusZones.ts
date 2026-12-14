import {
  Cpu,
  Compass,
  Sigma,
  Music2,
  Rocket,
  Languages,
} from 'lucide-react';
import { SkillCategory } from '../types/skillswap';

export interface CampusZoneMeta {
  category: SkillCategory;
  zoneName: string;
  sectorCode: string;
  tagline: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  glowColor: string;
  icon: typeof Cpu;
}

export const CAMPUS_ZONES: Record<SkillCategory, CampusZoneMeta> = {
  'Coding & Tech': {
    category: 'Coding & Tech',
    zoneName: 'Quantum Lab',
    sectorCode: 'SEC-01',
    tagline: 'Algorithms, React systems & neural code',
    accentText: 'text-cyan-700 dark:text-cyan-300',
    accentBg: 'bg-cyan-500/10 dark:bg-cyan-500/15',
    accentBorder: 'border-cyan-500/35 dark:border-cyan-400/35',
    glowColor: 'rgba(34, 211, 238, 0.28)',
    icon: Cpu,
  },
  'Design & UI/UX': {
    category: 'Design & UI/UX',
    zoneName: 'Holo Studio',
    sectorCode: 'SEC-02',
    tagline: 'Spatial interfaces, Figma tokens & motion',
    accentText: 'text-violet-700 dark:text-violet-300',
    accentBg: 'bg-violet-500/10 dark:bg-violet-400/15',
    accentBorder: 'border-violet-500/35 dark:border-violet-300/35',
    glowColor: 'rgba(196, 181, 253, 0.28)',
    icon: Compass,
  },
  'Academics & Math': {
    category: 'Academics & Math',
    zoneName: 'Logic Spire',
    sectorCode: 'SEC-03',
    tagline: 'Linear algebra, Bayes & econometrics',
    accentText: 'text-orange-700 dark:text-orange-300',
    accentBg: 'bg-orange-500/10 dark:bg-orange-500/15',
    accentBorder: 'border-orange-500/35 dark:border-orange-400/35',
    glowColor: 'rgba(249, 115, 22, 0.28)',
    icon: Sigma,
  },
  'Music & Arts': {
    category: 'Music & Arts',
    zoneName: 'Synth Amphitheater',
    sectorCode: 'SEC-04',
    tagline: 'Acoustic fingerpicking & lo-fi synthesis',
    accentText: 'text-amber-700 dark:text-amber-300',
    accentBg: 'bg-amber-500/10 dark:bg-amber-500/15',
    accentBorder: 'border-amber-500/35 dark:border-amber-400/35',
    glowColor: 'rgba(251, 191, 36, 0.25)',
    icon: Music2,
  },
  'Career & Prep': {
    category: 'Career & Prep',
    zoneName: 'Launchpad Hub',
    sectorCode: 'SEC-05',
    tagline: 'PM mock interviews & startup pitch decks',
    accentText: 'text-orange-700 dark:text-orange-300',
    accentBg: 'bg-orange-500/10 dark:bg-orange-500/15',
    accentBorder: 'border-orange-500/35 dark:border-orange-400/35',
    glowColor: 'rgba(249, 115, 22, 0.28)',
    icon: Rocket,
  },
  Languages: {
    category: 'Languages',
    zoneName: 'Polyglot Dome',
    sectorCode: 'SEC-06',
    tagline: 'Conversational fluency & cultural exchange',
    accentText: 'text-cyan-700 dark:text-cyan-300',
    accentBg: 'bg-cyan-500/10 dark:bg-cyan-500/15',
    accentBorder: 'border-cyan-500/35 dark:border-cyan-400/35',
    glowColor: 'rgba(34, 211, 238, 0.28)',
    icon: Languages,
  },
};
