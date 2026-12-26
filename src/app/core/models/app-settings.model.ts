import { FirebaseOptions } from 'firebase/app';

export interface TempleSettings {
  name: string;
  shortName: string;
  locationSubtitle: string;
  logoPath: string;
}

export interface SeoGeoSettings {
  latitude: number;
  longitude: number;
}

export interface SeoOpeningHoursEntry {
  dayOfWeek: string[];
  opens: string;
  closes: string;
}

export interface SeoSettings {
  siteUrl: string;
  alternateNames: string[];
  defaultImagePath: string;
  defaultImageWidth: number;
  defaultImageHeight: number;
  geo?: SeoGeoSettings;
  openingHours?: SeoOpeningHoursEntry[];
}

export interface ContactSettings {
  street: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  email: string;
  mapsBaseUrl: string;
}

export interface ManagementMember {
  id: string;
  role: string;
  name: string;
  phone: string;
}

export interface ScheduleEntry {
  id: string;
  label: string;
  time: string;
}

export interface ScheduleSettings {
  weeklyRhythm: ScheduleEntry[];
  sundayDeewan: ScheduleEntry[];
  khalsaSchool: ScheduleEntry[];
  gurmatMusic: ScheduleEntry[];
}

export interface VolunteerSettings {
  name: string;
  email: string;
}

export interface GallerySettings {
  dataUrl: string;
}

export interface DonationSettings {
  enabled: boolean;
  paypalLink: string;
}

export interface BannerSettings {
  cacheTimeoutSeconds: number;
  dismissTimeoutSeconds: number;
  dataUrl: string;
}

export interface FeatureFlags {
  donations: boolean;
  events: boolean;
  gallery: boolean;
  announcements: boolean;
  contactInquiryForm: boolean;
  [key: string]: boolean;
}

export interface SocialLinksSettings {
  [platform: string]: string;
}

export interface AppSettings {
  temple: TempleSettings;
  seo: SeoSettings;
  contact: ContactSettings;
  management: ManagementMember[];
  schedules: ScheduleSettings;
  volunteer: VolunteerSettings;
  gallery: GallerySettings;
  donation: DonationSettings;
  banners: BannerSettings;
  firebase: FirebaseOptions;
  socialLinks: SocialLinksSettings;
  features: FeatureFlags;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  temple: {
    name: 'Gurudwara Singh Sabha Richmond VA',
    shortName: 'Gurudwara Singh Sabha',
    locationSubtitle: 'Richmond, Virginia',
    logoPath: 'assets/khanda.svg',
  },
  seo: {
    siteUrl: 'https://ricgurudwara.org',
    alternateNames: [
      'Gurdwara Singh Sabha Richmond',
      'Richmond Gurdwara',
      'Sikh Temple Richmond VA',
    ],
    defaultImagePath: 'assets/golden-temple-dawn.jpg',
    defaultImageWidth: 1200,
    defaultImageHeight: 630,
    geo: {
      latitude: 37.479098,
      longitude: -77.517181,
    },
    openingHours: [
      {
        dayOfWeek: ['Sunday'],
        opens: '05:30',
        closes: '17:00',
      },
    ],
  },
  contact: {
    street: '6611 Elkhart Road',
    city: 'N. Chesterfield',
    state: 'VA',
    zip: '23235',
    phone: '804-674-0718',
    email: 'ssricva@gmail.com',
    mapsBaseUrl: 'https://www.google.com/maps/dir/?api=1',
  },
  management: [
    {
      id: 'sewadar-in-chief',
      role: 'Sewadar-in-Chief',
      name: 'Surinder Singh',
      phone: '',
    },
    {
      id: 'head-granthi',
      role: 'Head Granthi',
      name: 'Balvinder Singh',
      phone: '',
    },
    {
      id: 'ragi-swaranjit',
      role: 'Ragi',
      name: 'Swaranjit Singh',
      phone: '',
    },
    {
      id: 'ragi-rajbir',
      role: 'Ragi',
      name: 'Rajbir Singh',
      phone: '',
    },
  ],
  schedules: {
    weeklyRhythm: [
      { id: 'sunday-deewan', label: 'Sunday Deewan', time: '10:30 AM' },
      { id: 'guru-ka-langar', label: 'Guru ka Langar', time: '1:15 PM' },
      { id: 'khalsa-school', label: 'Khalsa School', time: 'Sundays · 11 AM' },
    ],
    sundayDeewan: [
      { id: 'prakash', label: 'Prakash Guru Granth Sahib ji', time: '5:30 AM' },
      { id: 'nitnem', label: 'Nitnem Panj Baniyan', time: '6:00 AM' },
      { id: 'sukhmani-sahib', label: 'Paath Sri Sukhmani Sahib', time: '10:30 AM' },
      { id: 'kirtan', label: 'Kirtan', time: '12:00 PM - 1:00 PM' },
      { id: 'ardas', label: 'Ardas te Samapti', time: '1:15 PM' },
      { id: 'langar', label: 'Guru ka Langar', time: '1:15 PM' },
    ],
    khalsaSchool: [
      { id: 'khalsa-school-assembly', label: 'Assembly & Attendance', time: '10:55 AM' },
      { id: 'khalsa-school-class', label: 'Class Time', time: '11:00 AM - 12:00 PM' },
      { id: 'khalsa-school-announcements', label: 'Assembly & Announcements', time: '12:45 PM' },
    ],
    gurmatMusic: [
      {
        id: 'gurmat-music-classes',
        label: 'Gurmat Music Classes',
        time: 'Sundays · 3:00 PM - 5:00 PM',
      },
    ],
  },
  volunteer: {
    name: 'Sandeep Kaur',
    email: 'ssricva@gmail.com',
  },
  gallery: {
    dataUrl: '/assets/data/gallery.json',
  },
  donation: {
    enabled: false,
    paypalLink: '',
  },
  banners: {
    cacheTimeoutSeconds: 18000,
    dismissTimeoutSeconds: 432000,
    dataUrl: '/assets/data/banners.json',
  },
  firebase: {},
  socialLinks: {},
  features: {
    donations: true,
    events: true,
    gallery: true,
    announcements: true,
    contactInquiryForm: false,
  },
};
