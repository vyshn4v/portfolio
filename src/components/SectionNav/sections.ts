import {
  Award,
  Briefcase,
  Compass,
  Cpu,
  Layers,
  Mail,
  Sparkles,
  User,
  type LucideIcon,
} from 'lucide-react';

export interface SectionItem {
  id: string;
  label: string;
  short: string;
  subtitle: string;
  index: string;
  icon: LucideIcon;
}

export const NAV_SECTIONS: SectionItem[] = [
  {
    id: 'hero',
    label: 'Overview',
    short: 'Intro',
    subtitle: 'Role & highlights',
    index: '01',
    icon: Sparkles,
  },
  {
    id: 'about',
    label: 'About',
    short: 'About',
    subtitle: 'Summary & impact',
    index: '02',
    icon: User,
  },
  {
    id: 'experience',
    label: 'Experience',
    short: 'Roles',
    subtitle: 'Neutrinos · 2 yrs',
    index: '03',
    icon: Briefcase,
  },
  {
    id: 'projects',
    label: 'Featured Work',
    short: 'Work',
    subtitle: 'Yoho · Scanner · RAG',
    index: '04',
    icon: Layers,
  },
  {
    id: 'skills',
    label: 'Expertise',
    short: 'Skills',
    subtitle: 'AI · Backend · Cloud',
    index: '05',
    icon: Cpu,
  },
  {
    id: 'philosophy',
    label: 'Philosophy',
    short: 'Approach',
    subtitle: 'Core principles',
    index: '06',
    icon: Compass,
  },
  {
    id: 'certifications',
    label: 'Certifications',
    short: 'Certs',
    subtitle: 'Creds & education',
    index: '07',
    icon: Award,
  },
  {
    id: 'contact',
    label: 'Get in Touch',
    short: 'Contact',
    subtitle: 'Email · Phone · Links',
    index: '08',
    icon: Mail,
  },
];
