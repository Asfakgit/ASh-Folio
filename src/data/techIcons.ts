// Brand icon and colour for each entry in techStack (Skills tiles and the hero's tech strip)
import type { IconType } from 'react-icons';
import { FaDatabase } from 'react-icons/fa';
import {
  SiReact,
  SiNextdotjs,
  SiJavascript,
  SiTypescript,
  SiPython,
  SiVite,
  SiTailwindcss,
  SiMui,
  SiCapacitor,
  SiAndroid,
  SiElectron,
  SiFirebase,
  SiGoogleappsscript,
  SiGooglesheets,
  SiGradio,
  SiFigma,
  SiWordpress,
  SiGit,
  SiGithub,
} from 'react-icons/si';
import { techStack } from './portfolio';

export const TECH_ICONS: Record<(typeof techStack)[number], { icon: IconType; color: string }> = {
  React: { icon: SiReact, color: '#61DAFB' },
  'Next.js': { icon: SiNextdotjs, color: '#FFFFFF' },
  JavaScript: { icon: SiJavascript, color: '#F7DF1E' },
  TypeScript: { icon: SiTypescript, color: '#3178C6' },
  Python: { icon: SiPython, color: '#4B8BBE' },
  Vite: { icon: SiVite, color: '#A78BFA' },
  Tailwind: { icon: SiTailwindcss, color: '#38BDF8' },
  MUI: { icon: SiMui, color: '#007FFF' },
  Capacitor: { icon: SiCapacitor, color: '#53B9FF' },
  Android: { icon: SiAndroid, color: '#3DDC84' },
  Electron: { icon: SiElectron, color: '#9FEAF9' },
  Firebase: { icon: SiFirebase, color: '#FFCA28' },
  SQL: { icon: FaDatabase, color: '#7DD3FC' },
  'Apps Script': { icon: SiGoogleappsscript, color: '#4285F4' },
  Sheets: { icon: SiGooglesheets, color: '#34A853' },
  Gradio: { icon: SiGradio, color: '#FF7C00' },
  Figma: { icon: SiFigma, color: '#F24E1E' },
  WordPress: { icon: SiWordpress, color: '#21759B' },
  Git: { icon: SiGit, color: '#F05032' },
  GitHub: { icon: SiGithub, color: '#FFFFFF' },
};
