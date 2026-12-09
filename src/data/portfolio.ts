// All portfolio content lives here. Edit this file to update the site.

export const profile = {
  name: 'Ashfak',
  fullTitle: 'Full-Stack Developer',
  secondaryTitle: 'App Builder',
  eyebrow: 'Software Engineer · Full-Stack Developer',
  tagline: 'I build offline-first apps that run real businesses and everyday lives.',
  email: 'asfakahammd@gmail.com',
  /** WhatsApp number in international format, digits only (91 = India). */
  whatsapp: '918089974243',
  github: 'https://github.com/Asfakgit',
  githubHandle: 'Asfakgit',
  portrait: '/ashfak-portrait.webp',
  /** Suit photo for the About section's hanging frame */
  aboutPhoto: '/professional.jpg',
  avatar: '/ashfak-avatar.webp',
};

export const stats = [
  { value: 2, suffix: '', label: 'Years in ERP Software' },
  { value: 5, suffix: '', label: 'Products Built' },
  { value: 100, suffix: '+', label: 'Commits Shipped' },
  { value: 3, suffix: '', label: 'Platforms: Web · Android · Desktop' },
];

/**
 * Industry experience, shown in the Experience section (under Projects). Each point appears once.
 * `icon` names map to icons in Experience.tsx.
 */
export const experience = {
  role: 'Software Developer – ERP & Business Applications',
  company: 'MYM Infotech',
  companyInfo: 'ERP software company · Saudi Arabia',
  duration: '2 Years',
  summary: 'I work across the company’s three main products: integrations, responsive interfaces, reports, product content and app releases.',
  products: [
    {
      name: 'BizMagnet ERP',
      kind: 'Enterprise Resource Planning',
      icon: 'erp',
      points: [
        { icon: 'print', text: 'Created report pages and reusable print templates' },
        { icon: 'bell', text: 'Added push notifications' },
        { icon: 'web', text: 'Designed the product website and wrote its content' },
        { icon: 'book', text: 'Worked on the WordPress site and Knowledge Base' },
        { icon: 'video', text: 'Made product demo and tutorial videos' },
      ],
    },
    {
      name: 'POS',
      kind: 'Point of Sale',
      icon: 'pos',
      points: [
        { icon: 'structure', text: 'Restructured the POS modules' },
        { icon: 'responsive', text: 'Made the UI responsive for mobile phones and POS terminal tablets' },
        { icon: 'table', text: 'Built table selection for restaurant orders' },
      ],
    },
    {
      name: 'BizConverse',
      kind: 'Business Chat App',
      icon: 'chat',
      /** Shown first, marked as the main contribution */
      highlight: { icon: 'webhook', text: 'Built the webhook integration' },
      points: [
        { icon: 'search', text: 'Developed global search and chat search' },
      ],
    },
  ],
  other: [
    { icon: 'database', text: 'Worked with SQL databases across the products' },
    { icon: 'play', text: 'Released Android apps on the Google Play Store' },
    { icon: 'figma', text: 'Designed web app screens in Figma' },
    { icon: 'bug', text: 'Debugging, testing and maintenance across all products' },
  ],
} as const;

export type Project = {
  id: string;
  number: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  logo: string;
  status: 'Live' | 'In Development';
  platforms: string[];
  tech: string[];
  features: string[];
  github?: string;
  /** Screens shown in the project view. frame 'desktop' renders in a browser window, otherwise in a phone. */
  gallery?: { src: string; caption: string; frame?: 'phone' | 'desktop' }[];
  live?: string;
  accent: string;
};

export const projects: Project[] = [
  {
    id: 'ash-flow',
    number: '01',
    name: 'Ash Flow',
    category: 'Personal Finance · P2P Ledger',
    summary: 'Track money you lend and borrow, chat with friends, settle up.',
    description:
      'A money ledger for friends and family. It works offline, updates instantly and syncs to Google Sheets in the background.',
    logo: '/projects/ash-flow.webp',
    status: 'Live',
    platforms: ['Web', 'Android', 'iOS', 'Desktop'],
    tech: ['React 19', 'Material UI', 'Firebase', 'Google Apps Script', 'Capacitor', 'Electron'],
    features: [
      'Lent, borrowed and partial payments with live balances',
      'Private and group chat with read receipts',
      'Push notifications and daily reminders',
      'Settle one entry or a whole account in one tap',
      'Audit trail for every change',
      'Reports with a Liquidity Health Score',
    ],
    github: 'https://github.com/Asfakgit/Ash-flow',
    gallery: [
      { src: '/mockups/af-overview.webp', caption: 'Financial overview & person balances' },
      { src: '/mockups/af-reports.webp', caption: 'Reports with Neural Telemetry insights' },
      { src: '/mockups/af-chatlist.webp', caption: 'Private & group chat' },
      { src: '/mockups/af-chat.webp', caption: 'Conversation with read status' },
      { src: '/mockups/af-features.webp', caption: 'Feature controls' },
      { src: '/mockups/af-settings.webp', caption: 'Themes, reminders & notifications' },
      { src: '/mockups/af-audit.webp', caption: 'Immutable audit history' },
    ],
    accent: '#7dd3fc',
  },
  {
    id: 'boxy',
    number: '02',
    name: 'Boxy POS',
    category: 'Point of Sale · Kitchen ERP',
    summary: 'Billing, stock and profit for a real cloud kitchen.',
    description:
      'The billing and kitchen system that runs Boxy Cloud Kitchen. It saves on the device first, so billing never stops when the internet does.',
    logo: '/projects/boxy.webp',
    status: 'Live',
    platforms: ['Web', 'Android'],
    tech: ['React', 'Vite', 'Tailwind CSS', 'Capacitor', 'Recharts', 'jsPDF', 'Google Apps Script', 'Android (Java)'],
    features: [
      'Fast billing with Cash, UPI and Credit',
      'Receipts and invoices as PDF',
      'Each sale deducts its ingredients from stock',
      'Low-stock alerts',
      'Live dashboard for sales and profit',
      'Monthly P&L and partner profit split',
    ],
    github: 'https://github.com/Asfakgit/Boxy',
    live: 'https://boxy-cloud-kitchen.vercel.app',
    gallery: [
      { src: '/mockups/boxy-d-pos.webp', caption: 'POS billing: menu grid & cart', frame: 'desktop' },
      { src: '/mockups/boxy-d-orders.webp', caption: 'Orders & invoices with gross profit', frame: 'desktop' },
      { src: '/mockups/boxy-d-stock.webp', caption: 'Stock & items with live alerts', frame: 'desktop' },
      { src: '/mockups/boxy-dashboard.webp', caption: 'Mobile dashboard: sales, costs, profit' },
      { src: '/mockups/boxy-pos.webp', caption: 'Mobile POS cart' },
      { src: '/mockups/boxy-receipt.webp', caption: 'Order completed: receipt & PDF' },
      { src: '/mockups/boxy-recipe.webp', caption: 'Recipes with auto stock deduction' },
    ],
    accent: '#a5b4fc',
  },
  {
    id: 'ash-trans',
    number: '03',
    name: 'Ash Trans',
    category: 'AI Translation · PDF & OCR',
    summary: 'Translate text, PDFs and images in 7 languages, privately.',
    description:
      'A free translator that runs on your own computer. It keeps PDF layouts intact and works from an Android app too.',
    logo: '/projects/ash-trans.webp',
    status: 'Live',
    platforms: ['Web', 'Android', 'Linux', 'Windows'],
    tech: ['Python', 'NLLB-200', 'CTranslate2', 'PyMuPDF', 'Tesseract OCR', 'Gradio', 'Capacitor'],
    features: [
      '7 languages, including Arabic and Manglish',
      'PDFs keep their tables and columns',
      'Reads scanned pages (OCR)',
      'Images to PDF, and PDF splitting',
      'Secure access from your phone',
    ],
    github: 'https://github.com/Asfakgit/Ash-Trans',
    accent: '#38bdf8',
  },
  {
    id: 'ash-do',
    number: '04',
    name: 'Ash Do',
    category: 'Productivity · Focus · Diary',
    summary: 'Plan, focus and journal. Private and offline.',
    description:
      'A to-do, focus and diary app that works fully offline. Everything is encrypted on your device.',
    logo: '/projects/ash-do.webp',
    status: 'Live',
    platforms: ['Web (PWA)', 'Android'],
    tech: ['React', 'Vite', 'IndexedDB', 'Web Crypto', 'Capacitor', 'Recharts'],
    features: [
      'Add tasks in plain words',
      'Calendar and focus mode',
      'Diary with moods',
      'Reminders and alarms',
      'Encrypted backup and restore',
    ],
    github: 'https://github.com/Asfakgit/Ash-Do',
    accent: '#67e8f9',
  },
  {
    id: 'ash-vault',
    number: '05',
    name: 'Ash Vault',
    category: 'Security · Digital Vault',
    summary: 'A private vault for documents, IDs and photos.',
    description:
      'A secure place for your documents, IDs and photos. In development.',
    logo: '/projects/ash-vault.webp',
    status: 'In Development',
    platforms: ['Android', 'Web'],
    tech: ['Encryption', 'Offline-first', 'Mobile'],
    features: [
      'Private storage for documents, IDs and photos',
      'Strong on-device security',
      'Easy to search',
    ],
    accent: '#c4b5fd',
  },
];

/** About section. `icon` names map to icons in About.tsx. */
export const about = {
  fullName: 'Ashfak Ahmmed O',
  intro: 'I’m a Full-Stack Developer who builds ERP, POS and business software that companies rely on every day.',
  paragraphs: [
    'For the past 2 years I’ve been a Software Developer at MYM Infotech, a Saudi Arabia-based ERP company, working on BizMagnet ERP, a restaurant POS and the BizConverse chat app.',
    'Outside work I build my own products: a money ledger with chat, a cloud kitchen’s billing system, a private AI translator, and offline-first apps for planning and personal documents.',
    'I care about software that is fast, simple to use, and keeps working when the internet doesn’t.',
  ],
  facts: [
    { icon: 'role', label: 'Current role', value: 'Software Developer, MYM Infotech' },
    { icon: 'focus', label: 'Specialty', value: 'ERP, POS & business apps' },
    { icon: 'build', label: 'Also builds', value: 'Offline-first & on-device AI apps' },
  ],
  stack: [
    { group: 'Frontend & Mobile', items: ['React', 'TypeScript', 'Capacitor', 'Electron'] },
    { group: 'Backend & Data', items: ['Python', 'SQL', 'Firebase', 'Google Apps Script'] },
    { group: 'AI & Documents', items: ['NLLB-200', 'CTranslate2', 'Tesseract OCR'] },
    { group: 'Design & Content', items: ['Figma', 'WordPress'] },
  ],
};

export const services = [
  {
    title: 'Full-Stack Web Applications',
    desc: 'Fast web apps, from idea to launch.',
    example: 'Ash Flow',
    tag: 'Popular',
  },
  {
    title: 'Android & Cross-Platform Apps',
    desc: 'One app for Android, iOS and desktop.',
    example: 'Ash Do',
  },
  {
    title: 'POS & Business ERP Systems',
    desc: 'Billing, stock, staff, reports and print templates for your business.',
    example: 'Boxy POS · BizMagnet ERP',
  },
  {
    title: 'Webhook & API Integrations',
    desc: 'Connect your apps so data and events flow between them.',
    example: 'BizConverse',
  },
  {
    title: 'Offline-First Sync & Sheets Backends',
    desc: 'Apps that work offline and sync when back online.',
    example: 'Boxy POS · Ash Flow',
  },
  {
    title: 'AI Translation, OCR & Document AI',
    desc: 'Private translation and OCR on your own hardware.',
    example: 'Ash Trans',
    tag: 'AI',
  },
  {
    title: 'Real-Time Chat & Notifications',
    desc: 'Secure chat with read receipts and push alerts.',
    example: 'Ash Flow · BizMagnet ERP',
  },
  {
    title: 'UI/UX Design in Figma',
    desc: 'Clear screens and flows, designed before they’re built.',
    example: 'BizMagnet ERP · BizConverse',
  },
];

export const skills = [
  { title: 'Frontend Development', tools: 'React · Vite · Tailwind · MUI', projects: 4 },
  { title: 'ERP & Business Apps', tools: 'BizMagnet ERP · BizConverse · POS', projects: 3 },
  { title: 'Webhooks & Integrations', tools: 'Webhooks · BizConverse', projects: 1 },
  { title: 'UI/UX Design', tools: 'Figma · Web App UI', projects: 2 },
  { title: 'Cross-Platform Apps', tools: 'Capacitor · Android · iOS · Electron · Play Store', projects: 4 },
  { title: 'Offline-First Data & Sync', tools: 'IndexedDB · LocalStorage · Queues', projects: 3 },
  { title: 'Cloud Backends', tools: 'Google Apps Script · Firebase', projects: 2 },
  { title: 'AI & Machine Translation', tools: 'NLLB-200 · CTranslate2 · Transformers', projects: 1 },
  { title: 'Document AI & OCR', tools: 'Tesseract · PyMuPDF · HarfBuzz', projects: 1 },
  { title: 'Real-Time & Push', tools: 'Firestore · Realtime DB · FCM', projects: 2 },
];

export const techStack = [
  'React',
  'JavaScript',
  'TypeScript',
  'Python',
  'Vite',
  'Tailwind',
  'MUI',
  'Capacitor',
  'Android',
  'Electron',
  'Firebase',
  'SQL',
  'Apps Script',
  'Sheets',
  'Gradio',
  'Figma',
  'WordPress',
  'Git',
  'GitHub',
] as const;

export const navLinks = [
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'AI', href: '#ai' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
];

// ---------- Case studies (deep dives under the project grid) ----------
export type CaseStudy = {
  id: string;
  eyebrow: string;
  title: string;
  lead: string;
  accent: string;
  logo: string;
  phones: string[];
  metrics: { value: string; label: string }[];
  groups: { title: string; icon: 'chat' | 'shield' | 'chart' | 'bolt' | 'pos' | 'recipe' | 'team' | 'cloud'; points: string[] }[];
  github: string;
};

export const caseStudies: CaseStudy[] = [
  {
    id: 'ash-flow',
    eyebrow: 'Case Study 01 · Fintech',
    title: 'Ash Flow',
    lead: 'A money ledger with chat, so friends can track and settle what they owe.',
    accent: '#7dd3fc',
    logo: '/projects/ash-flow.webp',
    phones: ['/mockups/af-chat.webp', '/mockups/af-overview.webp', '/mockups/af-reports.webp'],
    metrics: [
      { value: '59', label: 'Commits' },
      { value: '4', label: 'Platforms' },
      { value: '25', label: 'Members per group' },
      { value: '0 ms', label: 'Optimistic UI latency' },
    ],
    groups: [
      {
        title: 'Private & group chat',
        icon: 'chat',
        points: [
          'Chats open only after both people accept',
          'Groups up to 25 with read receipts',
        ],
      },
      {
        title: 'Trust & audit',
        icon: 'shield',
        points: [
          'Every change is logged',
          'Edits need a reason',
        ],
      },
      {
        title: 'Neural Telemetry insights',
        icon: 'chart',
        points: [
          'Plain-language money insights',
          'A 100-point health score',
        ],
      },
      {
        title: 'Offline-first engine',
        icon: 'bolt',
        points: [
          'Instant updates, even offline',
          'Web, Android, iOS and desktop',
        ],
      },
    ],
    github: 'https://github.com/Asfakgit/Ash-flow',
  },
  {
    id: 'boxy',
    eyebrow: 'Case Study 02 · Restaurant Tech',
    title: 'Boxy POS',
    lead: 'The billing and kitchen system that runs Boxy Cloud Kitchen every day.',
    accent: '#a5b4fc',
    logo: '/projects/boxy.webp',
    phones: ['/mockups/boxy-receipt.webp', '/mockups/boxy-dashboard.webp', '/mockups/boxy-pos.webp'],
    metrics: [
      { value: '30', label: 'Commits' },
      { value: '12', label: 'Business modules' },
      { value: '100%', label: 'Works offline' },
      { value: '₹', label: 'INR-native' },
    ],
    groups: [
      {
        title: 'Billing at the counter',
        icon: 'pos',
        points: [
          'Cash, UPI and Credit',
          'Receipts printed on Android',
        ],
      },
      {
        title: 'Smart kitchen inventory',
        icon: 'recipe',
        points: [
          'A recipe for every dish',
          'Stock updates with each sale',
        ],
      },
      {
        title: 'People & money',
        icon: 'team',
        points: [
          'Staff attendance and salaries',
          'Monthly P&L and profit split',
        ],
      },
      {
        title: 'Built for the real world',
        icon: 'cloud',
        points: [
          'Works offline, syncs later',
          'PIN-locked admin area',
        ],
      },
    ],
    github: 'https://github.com/Asfakgit/Boxy',
  },
];

// ---------- AI & intelligence ----------
export const aiPipeline = [
  { step: '01', title: 'Read', desc: 'Pull out text and its position, with OCR for scans.' },
  { step: '02', title: 'Cache', desc: 'Skip sentences already translated.' },
  { step: '03', title: 'Batch', desc: 'Group the rest for speed.' },
  { step: '04', title: 'Translate', desc: 'Run the NLLB-200 model on the CPU.' },
  { step: '05', title: 'Rebuild', desc: 'Put the text back in the same layout.' },
];

export const aiStats = [
  { value: '600M', label: 'Parameter NLLB-200 model' },
  { value: 'int8', label: 'Quantized for CPU' },
  { value: '7', label: 'Languages incl. Manglish' },
  { value: '0', label: 'Cloud API calls' },
];

export const aiFeatures = [
  {
    title: 'Neural Machine Translation',
    project: 'Ash Trans',
    desc: 'Translation between 7 languages, right on your device.',
    kind: 'AI model',
  },
  {
    title: 'Document AI',
    project: 'Ash Trans',
    desc: 'Translated PDFs keep their photos, tables and layout.',
    kind: 'AI + vision',
  },
  {
    title: 'Natural-Language Task Entry',
    project: 'Ash Do',
    desc: 'Type “report tomorrow at 5 PM” and get a ready task.',
    kind: 'NLP parser',
  },
  {
    title: 'Neural Telemetry',
    project: 'Ash Flow',
    desc: 'Turns your ledger into simple insights and alerts.',
    kind: 'Insights engine',
  },
  {
    title: 'Self-Updating Inventory',
    project: 'Boxy POS',
    desc: 'Each sale updates stock and warns before it runs out.',
    kind: 'Automation',
  },
];
