export type UnitSystem = 'km' | 'mi';
export type CurrencyCode = string;
export type BikePreset = 'sport' | 'adventure' | 'cruiser' | 'commuter';

export type MaintenanceCategory =
  | 'Engine Oil'
  | 'Chain & Sprocket'
  | 'Brakes'
  | 'Tires'
  | 'Valve Clearance'
  | 'Coolant & Fluids'
  | 'Battery & Electrical'
  | 'General Inspection';

export type ServiceCategory = MaintenanceCategory | 'Repair';

export type ServiceType = 'Routine Maintenance' | 'Repair' | 'Inspection' | 'Upgrade';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  unitSystem: UnitSystem;
  currency: CurrencyCode;
  notificationsEnabled: boolean;
  reminderLeadDays: number;
  reminderLeadDistance: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Motorcycle {
  id: string;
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MaintenanceSchedule {
  id: string;
  ownerId: string;
  bikeId: string;
  title: string;
  category: MaintenanceCategory;
  intervalDistance: number;
  intervalMonths: number;
  lastServiceOdometer: number;
  lastServiceDate: string;
  nextDueOdometer: number;
  nextDueDate: string;
  priority: 'routine' | 'critical';
  active: boolean;
  notificationsActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceRecord {
  id: string;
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
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppTab = 'dashboard' | 'schedules' | 'history' | 'export';

export type ScheduleHealthStatus = 'overdue' | 'due-soon' | 'healthy' | 'paused';

export interface EvaluatedSchedule {
  schedule: MaintenanceSchedule;
  bike?: Motorcycle;
  status: ScheduleHealthStatus;
  remainingDistance: number | null;
  remainingDays: number | null;
  healthPercent: number;
  reasonText: string;
}
