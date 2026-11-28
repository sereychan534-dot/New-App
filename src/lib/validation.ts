import { isValidCurrencyCode } from './currencies';
import type {
  BikePreset,
  CurrencyCode,
  MaintenanceCategory,
  ServiceCategory,
  ServiceType,
  UnitSystem,
} from '../types/moto';

// Blueprint constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_\-]+$/,
  datePattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  displayNameMax: 80,
  emailMax: 160,
  nicknameMax: 60,
  makeMax: 50,
  modelMax: 60,
  vinMax: 25,
  plateMax: 20,
  bikeNotesMax: 500,
  scheduleTitleMax: 80,
  recordTitleMax: 100,
  providerMax: 100,
  technicianMax: 80,
  partsMax: 300,
  recordNotesMax: 1000,
} as const;

export const MAINTENANCE_CATEGORIES: MaintenanceCategory[] = [
  'Engine Oil',
  'Chain & Sprocket',
  'Brakes',
  'Tires',
  'Valve Clearance',
  'Coolant & Fluids',
  'Battery & Electrical',
  'General Inspection',
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [...MAINTENANCE_CATEGORIES, 'Repair'];

export const SERVICE_TYPES: ServiceType[] = [
  'Routine Maintenance',
  'Repair',
  'Inspection',
  'Upgrade',
];

export const BIKE_PRESETS: { value: BikePreset; label: string }[] = [
  { value: 'sport', label: 'Sport / Naked' },
  { value: 'adventure', label: 'Adventure / Dual-Sport' },
  { value: 'cruiser', label: 'Cruiser / Standard' },
  { value: 'commuter', label: 'Commuter / Scooter' },
];

export function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, Math.round(val)));
}

export function clampFloat(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  const rounded = Math.round(val * 100) / 100;
  return Math.min(max, Math.max(min, rounded));
}

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeDateStr(val: string): string {
  if (BLUEPRINT_LIMITS.datePattern.test(val)) return val;
  return todayIsoDate();
}

export function addMonthsToDateStr(dateStr: string, months: number): string {
  const base = normalizeDateStr(dateStr);
  const [y, m, d] = base.split('-').map(Number);
  const target = new Date(y, m - 1 + Math.max(0, months), d);
  const yy = target.getFullYear();
  const mm = String(target.getMonth() + 1).padStart(2, '0');
  const dd = String(target.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function sanitizeUserProfileInput(input: {
  uid: string;
  displayName: string;
  email: string;
  unitSystem: UnitSystem;
  currency: CurrencyCode;
  notificationsEnabled: boolean;
  reminderLeadDays: number;
  reminderLeadDistance: number;
}) {
  const upperCurrency = (input.currency || 'USD').trim().toUpperCase();
  return {
    uid: input.uid,
    displayName: clampStr(input.displayName || 'Rider', BLUEPRINT_LIMITS.displayNameMax) || 'Rider',
    email: clampStr(input.email || 'rider@example.com', BLUEPRINT_LIMITS.emailMax) || 'rider@example.com',
    unitSystem: (input.unitSystem === 'mi' ? 'mi' : 'km') as UnitSystem,
    currency: (isValidCurrencyCode(upperCurrency) ? upperCurrency : 'USD') as CurrencyCode,
    notificationsEnabled: Boolean(input.notificationsEnabled),
    reminderLeadDays: clampInt(input.reminderLeadDays, 1, 90),
    reminderLeadDistance: clampInt(input.reminderLeadDistance, 50, 10000),
  };
}

export function sanitizeMotorcycleInput(input: {
  ownerId: string;
  nickname: string;
  make: string;
  model: string;
  year: number;
  vin: string;
  licensePlate: string;
  engineCc: number;
  odometer: number;
  unit: UnitSystem;
  photoPreset: BikePreset;
  notes: string;
}) {
  return {
    ownerId: input.ownerId,
    nickname: clampStr(input.nickname, BLUEPRINT_LIMITS.nicknameMax) || 'My Motorcycle',
    make: clampStr(input.make, BLUEPRINT_LIMITS.makeMax) || 'Yamaha',
    model: clampStr(input.model, BLUEPRINT_LIMITS.modelMax) || 'MT-07',
    year: clampInt(input.year, 1950, 2035),
    vin: clampStr(input.vin.toUpperCase(), BLUEPRINT_LIMITS.vinMax),
    licensePlate: clampStr(input.licensePlate.toUpperCase(), BLUEPRINT_LIMITS.plateMax),
    engineCc: clampInt(input.engineCc, 49, 3500),
    odometer: clampInt(input.odometer, 0, 999999),
    unit: (input.unit === 'mi' ? 'mi' : 'km') as UnitSystem,
    photoPreset: (['sport', 'adventure', 'cruiser', 'commuter'].includes(input.photoPreset)
      ? input.photoPreset
      : 'sport') as BikePreset,
    notes: clampStr(input.notes, BLUEPRINT_LIMITS.bikeNotesMax),
  };
}

export function sanitizeScheduleInput(input: {
  ownerId: string;
  bikeId: string;
  title: string;
  category: MaintenanceCategory;
  intervalDistance: number;
  intervalMonths: number;
  lastServiceOdometer: number;
  lastServiceDate: string;
  nextDueOdometer?: number;
  nextDueDate?: string;
  priority: 'routine' | 'critical';
  active: boolean;
  notificationsActive: boolean;
}) {
  const intervalDistance = clampInt(input.intervalDistance, 0, 100000);
  const intervalMonths = clampInt(input.intervalMonths, 0, 120);
  const lastServiceOdometer = clampInt(input.lastServiceOdometer, 0, 999999);
  const lastServiceDate = normalizeDateStr(input.lastServiceDate);

  const computedNextOdo =
    input.nextDueOdometer !== undefined
      ? clampInt(input.nextDueOdometer, 0, 1099999)
      : clampInt(lastServiceOdometer + intervalDistance, 0, 1099999);

  const computedNextDate =
    input.nextDueDate && BLUEPRINT_LIMITS.datePattern.test(input.nextDueDate)
      ? input.nextDueDate
      : addMonthsToDateStr(lastServiceDate, intervalMonths || 12);

  return {
    ownerId: input.ownerId,
    bikeId: input.bikeId,
    title: clampStr(input.title, BLUEPRINT_LIMITS.scheduleTitleMax) || 'Scheduled Service',
    category: MAINTENANCE_CATEGORIES.includes(input.category) ? input.category : 'General Inspection',
    intervalDistance,
    intervalMonths,
    lastServiceOdometer,
    lastServiceDate,
    nextDueOdometer: computedNextOdo,
    nextDueDate: computedNextDate,
    priority: (input.priority === 'critical' ? 'critical' : 'routine') as 'routine' | 'critical',
    active: Boolean(input.active),
    notificationsActive: Boolean(input.notificationsActive),
  };
}

export function sanitizeServiceRecordInput(input: {
  ownerId: string;
  bikeId: string;
  scheduleId: string;
  serviceDate: string;
  odometerAtService: number;
  category: ServiceCategory;
  title: string;
  serviceType: ServiceType;
  providerName: string;
  technician: string;
  cost: number;
  partsSummary: string;
  notes: string;
  warrantyMonths: number;
}) {
  const cleanSchedId =
    input.scheduleId && BLUEPRINT_LIMITS.idPattern.test(input.scheduleId)
      ? input.scheduleId.slice(0, 128)
      : '';

  return {
    ownerId: input.ownerId,
    bikeId: input.bikeId,
    scheduleId: cleanSchedId,
    serviceDate: normalizeDateStr(input.serviceDate),
    odometerAtService: clampInt(input.odometerAtService, 0, 999999),
    category: SERVICE_CATEGORIES.includes(input.category) ? input.category : 'General Inspection',
    title: clampStr(input.title, BLUEPRINT_LIMITS.recordTitleMax) || 'Service Entry',
    serviceType: SERVICE_TYPES.includes(input.serviceType) ? input.serviceType : 'Routine Maintenance',
    providerName: clampStr(input.providerName, BLUEPRINT_LIMITS.providerMax),
    technician: clampStr(input.technician, BLUEPRINT_LIMITS.technicianMax),
    cost: clampFloat(input.cost, 0, 100000),
    partsSummary: clampStr(input.partsSummary, BLUEPRINT_LIMITS.partsMax),
    notes: clampStr(input.notes, BLUEPRINT_LIMITS.recordNotesMax),
    warrantyMonths: clampInt(input.warrantyMonths, 0, 120),
  };
}
