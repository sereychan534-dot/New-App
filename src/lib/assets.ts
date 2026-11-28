export interface FeatureAsset {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  alt: string;
  tabTarget: 'dashboard' | 'schedules' | 'history' | 'export';
}

export const HERO_GARAGE_IMAGE = '/src/assets/images/cartoon_hero_garage_1795865850673.jpg';

export const FEATURE_ASSETS: FeatureAsset[] = [
  {
    id: 'maintenance-reminders',
    title: 'Automated Service Intervals',
    subtitle: 'Distance & Calendar Triggers',
    description:
      'Dual-trigger maintenance tracking monitors both odometer mileage and calendar months so oil, coolant, and valve checks never slip.',
    image: '/src/assets/images/cartoon_feat_oil_reminders_1795865850056.jpg',
    alt: 'Cartoon illustration of motorcycle engine oil, oil filter, copper washer, funnel, and checklist',
    tabTarget: 'schedules',
  },
  {
    id: 'repair-history',
    title: 'Verified Repair Logbook',
    subtitle: 'Parts, Torque & Cost Ledger',
    description:
      'Log every shop visit or DIY wrench session with parts replaced, technician notes, warranty duration, and itemized service spend.',
    image: '/src/assets/images/cartoon_feat_repair_log_1795865850540.jpg',
    alt: 'Cartoon illustration of a red brake caliper, chrome sockets, and digital torque wrench on a mat',
    tabTarget: 'history',
  },
  {
    id: 'cloud-sync',
    title: 'iOS & Android Cloud Sync',
    subtitle: 'Cross-Device Real-Time State',
    description:
      'Installable mobile app for iPhone and Android with live cloud synchronization across every phone, tablet, and garage desktop.',
    image: '/src/assets/images/cartoon_feat_cloud_sync_1795865850823.jpg',
    alt: 'Cartoon illustration of a smartphone next to a motorcycle ignition key and floating cloud sync icon',
    tabTarget: 'export',
  },
  {
    id: 'service-export',
    title: 'Professional Record Export',
    subtitle: 'Certified PDF Dossier & CSV',
    description:
      'Generate dealership-ready PDF service dossiers with VIN, odometer progression, and complete repair tables for resale or warranty claims.',
    image: '/src/assets/images/cartoon_feat_export_dossier_1795865852861.jpg',
    alt: 'Cartoon illustration of a motorcycle service binder, brass caliper, and certified service badge',
    tabTarget: 'export',
  },
  {
    id: 'wear-scheduling',
    title: 'Smart Scheduling Alerts',
    subtitle: 'Proactive Wear Notifications',
    description:
      'Automated browser alerts and downloadable calendar reminders notify you before chain tension, brake pads, or tire wear reach critical limits.',
    image: '/src/assets/images/cartoon_feat_chain_schedule_1795865852550.jpg',
    alt: 'Cartoon illustration of a golden motorcycle drive chain, black rear sprocket, and tire pressure gauge',
    tabTarget: 'schedules',
  },
];
