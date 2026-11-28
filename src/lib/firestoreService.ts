import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import { computeStarterDates, getDefaultTemplates } from './maintenanceEngine';
import {
  addMonthsToDateStr,
  sanitizeMotorcycleInput,
  sanitizeScheduleInput,
  sanitizeServiceRecordInput,
  sanitizeUserProfileInput,
  todayIsoDate,
} from './validation';
import type {
  BikePreset,
  CurrencyCode,
  MaintenanceCategory,
  MaintenanceSchedule,
  Motorcycle,
  ServiceCategory,
  ServiceRecord,
  ServiceType,
  UnitSystem,
  UserProfile,
} from '../types/moto';

function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '');
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const fallbackEmail = `${user.uid.slice(0, 40)}@facebook.moto-care.app`;
    const clean = sanitizeUserProfileInput({
      uid: user.uid,
      displayName: user.displayName || 'Moto Rider',
      email: user.email || fallbackEmail,
      unitSystem: 'km',
      currency: 'USD',
      notificationsEnabled: false,
      reminderLeadDays: 14,
      reminderLeadDistance: 500,
    });
    await setDoc(ref, {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  current: UserProfile,
  patch: Partial<
    Pick<
      UserProfile,
      'displayName' | 'unitSystem' | 'currency' | 'notificationsEnabled' | 'reminderLeadDays' | 'reminderLeadDistance'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  const clean = sanitizeUserProfileInput({
    uid,
    displayName: patch.displayName ?? current.displayName,
    email: current.email,
    unitSystem: patch.unitSystem ?? current.unitSystem,
    currency: patch.currency ?? current.currency,
    notificationsEnabled: patch.notificationsEnabled ?? current.notificationsEnabled,
    reminderLeadDays: patch.reminderLeadDays ?? current.reminderLeadDays,
    reminderLeadDistance: patch.reminderLeadDistance ?? current.reminderLeadDistance,
  });

  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clean.displayName,
      email: clean.email,
      unitSystem: clean.unitSystem,
      currency: clean.currency,
      notificationsEnabled: clean.notificationsEnabled,
      reminderLeadDays: clean.reminderLeadDays,
      reminderLeadDistance: clean.reminderLeadDistance,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserGarage(
  uid: string,
  callbacks: {
    onBikes: (bikes: Motorcycle[]) => void;
    onSchedules: (schedules: MaintenanceSchedule[]) => void;
    onRecords: (records: ServiceRecord[]) => void;
    onProfile: (profile: UserProfile | null) => void;
  }
): () => void {
  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        callbacks.onProfile(snap.exists() ? (snap.data() as UserProfile) : null);
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    )
  );

  const bikesQuery = query(collection(db, 'motorcycles'), where('ownerId', '==', uid));
  unsubs.push(
    onSnapshot(
      bikesQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Motorcycle, 'id'>) }));
        list.sort((a, b) => b.year - a.year || a.nickname.localeCompare(b.nickname));
        callbacks.onBikes(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'motorcycles')
    )
  );

  const schedQuery = query(collection(db, 'maintenanceSchedules'), where('ownerId', '==', uid));
  unsubs.push(
    onSnapshot(
      schedQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MaintenanceSchedule, 'id'>),
        }));
        list.sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate));
        callbacks.onSchedules(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'maintenanceSchedules')
    )
  );

  const recQuery = query(collection(db, 'serviceRecords'), where('ownerId', '==', uid));
  unsubs.push(
    onSnapshot(
      recQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ServiceRecord, 'id'>),
        }));
        list.sort((a, b) => b.serviceDate.localeCompare(a.serviceDate));
        callbacks.onRecords(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'serviceRecords')
    )
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function createMotorcycle(
  uid: string,
  input: {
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
  },
  autoCreateSchedules: boolean
): Promise<string> {
  const bikeId = generateDocId('bike');
  const cleanBike = sanitizeMotorcycleInput({ ...input, ownerId: uid });
  const path = `motorcycles/${bikeId}`;

  try {
    await setDoc(doc(db, 'motorcycles', bikeId), {
      ...cleanBike,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (autoCreateSchedules) {
      const templates = getDefaultTemplates(cleanBike.unit);
      const batch = writeBatch(db);
      for (const tpl of templates) {
        const schedId = generateDocId('sched');
        const dates = computeStarterDates(tpl.intervalMonths);
        const cleanSched = sanitizeScheduleInput({
          ownerId: uid,
          bikeId,
          title: tpl.title,
          category: tpl.category,
          intervalDistance: tpl.intervalDistance,
          intervalMonths: tpl.intervalMonths,
          lastServiceOdometer: cleanBike.odometer,
          lastServiceDate: dates.lastServiceDate,
          nextDueOdometer: cleanBike.odometer + tpl.intervalDistance,
          nextDueDate: dates.nextDueDate,
          priority: tpl.priority,
          active: true,
          notificationsActive: true,
        });
        batch.set(doc(db, 'maintenanceSchedules', schedId), {
          ...cleanSched,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }

    return bikeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMotorcycleDetails(
  uid: string,
  bikeId: string,
  input: {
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
  }
): Promise<void> {
  const clean = sanitizeMotorcycleInput({ ...input, ownerId: uid });
  const path = `motorcycles/${bikeId}`;
  try {
    await updateDoc(doc(db, 'motorcycles', bikeId), {
      nickname: clean.nickname,
      make: clean.make,
      model: clean.model,
      year: clean.year,
      vin: clean.vin,
      licensePlate: clean.licensePlate,
      engineCc: clean.engineCc,
      odometer: clean.odometer,
      unit: clean.unit,
      photoPreset: clean.photoPreset,
      notes: clean.notes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateBikeOdometer(bikeId: string, newOdometer: number): Promise<void> {
  const path = `motorcycles/${bikeId}`;
  const cleanOdo = Math.min(999999, Math.max(0, Math.round(newOdometer)));
  try {
    await updateDoc(doc(db, 'motorcycles', bikeId), {
      odometer: cleanOdo,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMotorcycleWithData(
  bikeId: string,
  schedules: MaintenanceSchedule[],
  records: ServiceRecord[]
): Promise<void> {
  const path = `motorcycles/${bikeId}`;
  try {
    const batch = writeBatch(db);
    schedules
      .filter((s) => s.bikeId === bikeId)
      .forEach((s) => batch.delete(doc(db, 'maintenanceSchedules', s.id)));
    records
      .filter((r) => r.bikeId === bikeId)
      .forEach((r) => batch.delete(doc(db, 'serviceRecords', r.id)));
    batch.delete(doc(db, 'motorcycles', bikeId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createSchedule(
  uid: string,
  input: {
    bikeId: string;
    title: string;
    category: MaintenanceCategory;
    intervalDistance: number;
    intervalMonths: number;
    lastServiceOdometer: number;
    lastServiceDate: string;
    priority: 'routine' | 'critical';
    notificationsActive: boolean;
  }
): Promise<string> {
  const schedId = generateDocId('sched');
  const clean = sanitizeScheduleInput({
    ...input,
    ownerId: uid,
    active: true,
  });
  const path = `maintenanceSchedules/${schedId}`;
  try {
    await setDoc(doc(db, 'maintenanceSchedules', schedId), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return schedId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleScheduleState(
  scheduleId: string,
  active: boolean,
  notificationsActive: boolean
): Promise<void> {
  const path = `maintenanceSchedules/${scheduleId}`;
  try {
    await updateDoc(doc(db, 'maintenanceSchedules', scheduleId), {
      active: Boolean(active),
      notificationsActive: Boolean(notificationsActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSchedule(scheduleId: string): Promise<void> {
  const path = `maintenanceSchedules/${scheduleId}`;
  try {
    await deleteDoc(doc(db, 'maintenanceSchedules', scheduleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createServiceRecord(
  uid: string,
  input: {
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
  },
  linkedBike?: Motorcycle,
  linkedSchedule?: MaintenanceSchedule
): Promise<string> {
  const recId = generateDocId('rec');
  const clean = sanitizeServiceRecordInput({ ...input, ownerId: uid });
  const path = `serviceRecords/${recId}`;

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'serviceRecords', recId), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (linkedBike && clean.odometerAtService > linkedBike.odometer) {
      batch.update(doc(db, 'motorcycles', linkedBike.id), {
        odometer: clean.odometerAtService,
        updatedAt: serverTimestamp(),
      });
    }

    if (linkedSchedule) {
      const nextOdo = Math.min(
        1099999,
        clean.odometerAtService + linkedSchedule.intervalDistance
      );
      const nextDate = addMonthsToDateStr(clean.serviceDate, linkedSchedule.intervalMonths || 12);
      batch.update(doc(db, 'maintenanceSchedules', linkedSchedule.id), {
        lastServiceOdometer: clean.odometerAtService,
        lastServiceDate: clean.serviceDate,
        nextDueOdometer: nextOdo,
        nextDueDate: nextDate,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return recId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteServiceRecord(recordId: string): Promise<void> {
  const path = `serviceRecords/${recordId}`;
  try {
    await deleteDoc(doc(db, 'serviceRecords', recordId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleMotorcycle(uid: string): Promise<void> {
  const bikeId = generateDocId('bike');
  const today = todayIsoDate();
  const cleanBike = sanitizeMotorcycleInput({
    ownerId: uid,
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
    notes: 'Öhlins rear shock, quickshifter calibrated, kept on battery tender during winter.',
  });

  try {
    // Write motorcycle first so security rules `exists()` / `get()` checks pass for dependent docs
    await setDoc(doc(db, 'motorcycles', bikeId), {
      ...cleanBike,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const batch = writeBatch(db);

    const schedules: Array<{
      title: string;
      category: MaintenanceCategory;
      intervalDistance: number;
      intervalMonths: number;
      lastServiceOdometer: number;
      lastServiceDate: string;
      nextDueOdometer: number;
      nextDueDate: string;
      priority: 'routine' | 'critical';
    }> = [
      {
        title: 'Full Synthetic Engine Oil & OEM Filter',
        category: 'Engine Oil',
        intervalDistance: 5000,
        intervalMonths: 6,
        lastServiceOdometer: 4800,
        lastServiceDate: addMonthsToDateStr(today, -5),
        nextDueOdometer: 9800,
        nextDueDate: addMonthsToDateStr(today, 1),
        priority: 'critical',
      },
      {
        title: 'Drive Chain Tension & O-Ring Lube',
        category: 'Chain & Sprocket',
        intervalDistance: 1000,
        intervalMonths: 2,
        lastServiceOdometer: 8350,
        lastServiceDate: addMonthsToDateStr(today, -2),
        nextDueOdometer: 9350,
        nextDueDate: today,
        priority: 'critical',
      },
      {
        title: 'DOT 4 Brake Fluid & Radial Pad Check',
        category: 'Brakes',
        intervalDistance: 12000,
        intervalMonths: 12,
        lastServiceOdometer: 1000,
        lastServiceDate: addMonthsToDateStr(today, -9),
        nextDueOdometer: 13000,
        nextDueDate: addMonthsToDateStr(today, 3),
        priority: 'routine',
      },
    ];

    for (const s of schedules) {
      const schedId = generateDocId('sched');
      const cleanSched = sanitizeScheduleInput({
        ownerId: uid,
        bikeId,
        ...s,
        active: true,
        notificationsActive: true,
      });
      batch.set(doc(db, 'maintenanceSchedules', schedId), {
        ...cleanSched,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const sampleRecords: Array<{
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
    }> = [
      {
        serviceDate: addMonthsToDateStr(today, -2),
        odometerAtService: 8350,
        category: 'Tires',
        title: 'Front & Rear Hypersport Tire Mounting & Balance',
        serviceType: 'Routine Maintenance',
        providerName: 'Apex Moto Workshop',
        technician: 'Marco Vance',
        cost: 418.5,
        partsSummary: 'Michelin Power 6 (120/70ZR17 & 180/55ZR17), Aluminum Valve Stems',
        notes: 'Balanced to 0g tolerance. Rear axle torqued to 150 Nm.',
        warrantyMonths: 6,
      },
      {
        serviceDate: addMonthsToDateStr(today, -5),
        odometerAtService: 4800,
        category: 'Engine Oil',
        title: '5,000 km Synthetic Oil & Filter Service',
        serviceType: 'Routine Maintenance',
        providerName: 'Home Garage (DIY)',
        technician: 'Owner',
        cost: 74.0,
        partsSummary: 'Yamalube Full Synthetic 10W-40 (3.2L), Yamaha 5GH Filter, Copper Crush Washer',
        notes: 'Drain plug torqued to 43 Nm. Zero metal residue on magnetic plug.',
        warrantyMonths: 0,
      },
      {
        serviceDate: addMonthsToDateStr(today, -9),
        odometerAtService: 1000,
        category: 'General Inspection',
        title: 'Break-In 1,000 km Factory Inspection',
        serviceType: 'Inspection',
        providerName: 'Pacific Yamaha Motorsport',
        technician: 'Elena K.',
        cost: 215.0,
        partsSummary: 'OEM Oil Filter, Break-In Oil, Diagnostic ECU Scan',
        notes: 'Throttle body sync verified, steering head bearings torqued, warranty stamped.',
        warrantyMonths: 12,
      },
    ];

    for (const r of sampleRecords) {
      const recId = generateDocId('rec');
      const cleanRec = sanitizeServiceRecordInput({
        ownerId: uid,
        bikeId,
        scheduleId: '',
        ...r,
      });
      batch.set(doc(db, 'serviceRecords', recId), {
        ...cleanRec,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `motorcycles/${bikeId}`);
  }
}

export type { CurrencyCode };
