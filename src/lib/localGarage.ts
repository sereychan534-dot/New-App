import { addMonthsToDateStr, todayIsoDate } from './validation';
import type {
  MaintenanceSchedule,
  Motorcycle,
  ServiceRecord,
  UserProfile,
} from '../types/moto';

export interface LocalGarageState {
  profile: UserProfile;
  bikes: Motorcycle[];
  schedules: MaintenanceSchedule[];
  records: ServiceRecord[];
}

const STORAGE_KEY = 'moto-care-local-garage-v1';

export function createStarterLocalGarage(): LocalGarageState {
  const today = todayIsoDate();
  const bikeId = 'local_bike_mt09';

  const profile: UserProfile = {
    uid: 'local-rider',
    displayName: 'Garage Rider',
    email: 'local@moto-care.app',
    unitSystem: 'km',
    currency: 'USD',
    notificationsEnabled: false,
    reminderLeadDays: 14,
    reminderLeadDistance: 500,
  };

  const bikes: Motorcycle[] = [
    {
      id: bikeId,
      ownerId: 'local-rider',
      nickname: 'Midnight Triple',
      make: 'Yamaha',
      model: 'MT-09 SP',
      year: 2024,
      vin: 'JYARN79E0RA004812',
      licensePlate: 'MC-890R',
      engineCc: 890,
      odometer: 9420,
      unit: 'km',
      photoPreset: 'sport',
      notes: 'Synthetic 10W-40 oil, Michelin Power 6 tires, chain slack 30mm.',
    },
  ];

  const schedules: MaintenanceSchedule[] = [
    {
      id: 'local_sched_oil',
      ownerId: 'local-rider',
      bikeId,
      title: 'Full Synthetic Engine Oil & OEM Filter',
      category: 'Engine Oil',
      intervalDistance: 5000,
      intervalMonths: 6,
      lastServiceOdometer: 4800,
      lastServiceDate: addMonthsToDateStr(today, -5),
      nextDueOdometer: 9800,
      nextDueDate: addMonthsToDateStr(today, 1),
      priority: 'critical',
      active: true,
      notificationsActive: true,
    },
    {
      id: 'local_sched_chain',
      ownerId: 'local-rider',
      bikeId,
      title: 'Drive Chain Tension & O-Ring Lube',
      category: 'Chain & Sprocket',
      intervalDistance: 1000,
      intervalMonths: 2,
      lastServiceOdometer: 8350,
      lastServiceDate: addMonthsToDateStr(today, -2),
      nextDueOdometer: 9350,
      nextDueDate: today,
      priority: 'critical',
      active: true,
      notificationsActive: true,
    },
    {
      id: 'local_sched_brakes',
      ownerId: 'local-rider',
      bikeId,
      title: 'DOT 4 Brake Fluid & Radial Pad Check',
      category: 'Brakes',
      intervalDistance: 12000,
      intervalMonths: 12,
      lastServiceOdometer: 1000,
      lastServiceDate: addMonthsToDateStr(today, -9),
      nextDueOdometer: 13000,
      nextDueDate: addMonthsToDateStr(today, 3),
      priority: 'routine',
      active: true,
      notificationsActive: true,
    },
  ];

  const records: ServiceRecord[] = [
    {
      id: 'local_rec_tires',
      ownerId: 'local-rider',
      bikeId,
      scheduleId: '',
      serviceDate: addMonthsToDateStr(today, -2),
      odometerAtService: 8350,
      category: 'Tires',
      title: 'Front & Rear Hypersport Tire Mounting & Balance',
      serviceType: 'Routine Maintenance',
      providerName: 'Apex Moto Workshop',
      technician: 'Marco Vance',
      cost: 418.5,
      partsSummary: 'Michelin Power 6 (120/70ZR17 & 180/55ZR17), Valve Stems',
      notes: 'Balanced to 0g tolerance. Rear axle torqued to 150 Nm.',
      warrantyMonths: 6,
    },
    {
      id: 'local_rec_oil',
      ownerId: 'local-rider',
      bikeId,
      scheduleId: '',
      serviceDate: addMonthsToDateStr(today, -5),
      odometerAtService: 4800,
      category: 'Engine Oil',
      title: '5,000 km Synthetic Oil & Filter Service',
      serviceType: 'Routine Maintenance',
      providerName: 'Home Garage (DIY)',
      technician: 'Owner',
      cost: 74,
      partsSummary: 'Yamalube Full Synthetic 10W-40 (3.2L), 5GH Filter, Crush Washer',
      notes: 'Drain plug torqued to 43 Nm. Clean magnetic drain tip.',
      warrantyMonths: 0,
    },
    {
      id: 'local_rec_breakin',
      ownerId: 'local-rider',
      bikeId,
      scheduleId: '',
      serviceDate: addMonthsToDateStr(today, -9),
      odometerAtService: 1000,
      category: 'General Inspection',
      title: 'Break-In 1,000 km Factory Inspection',
      serviceType: 'Inspection',
      providerName: 'Pacific Yamaha Motorsport',
      technician: 'Elena K.',
      cost: 215,
      partsSummary: 'OEM Oil Filter, Break-In Oil, Diagnostic ECU Scan',
      notes: 'Throttle body sync verified, steering head bearings torqued.',
      warrantyMonths: 12,
    },
  ];

  return { profile, bikes, schedules, records };
}

export function loadLocalGarage(): LocalGarageState {
  if (typeof window === 'undefined') return createStarterLocalGarage();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const starter = createStarterLocalGarage();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }
    const parsed = JSON.parse(raw) as Partial<LocalGarageState>;
    if (!parsed.profile || !Array.isArray(parsed.bikes)) {
      return createStarterLocalGarage();
    }
    return {
      profile: parsed.profile,
      bikes: parsed.bikes,
      schedules: Array.isArray(parsed.schedules) ? parsed.schedules : [],
      records: Array.isArray(parsed.records) ? parsed.records : [],
    };
  } catch {
    return createStarterLocalGarage();
  }
}

export function saveLocalGarage(state: LocalGarageState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}
