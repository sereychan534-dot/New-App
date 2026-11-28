// Security TDD verification suite for Moto-Care Firestore Rules (Dirty Dozen payloads)
// Designed for @firebase/rules-unit-testing against firestore.rules

export const DIRTY_DOZEN_PAYLOADS = [
  {
    name: '01_unverified_email_write',
    collection: 'motorcycles',
    docId: 'bike_unverified',
    auth: { uid: 'user_a', email_verified: false },
    operation: 'create',
    payload: {
      ownerId: 'user_a',
      nickname: 'Track Bike',
      make: 'Yamaha',
      model: 'MT-09',
      year: 2024,
      vin: 'JYARN1234567890',
      licensePlate: 'MC-909',
      engineCc: 890,
      odometer: 4200,
      unit: 'km',
      photoPreset: 'sport',
      notes: ''
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '02_identity_spoofing_bike_create',
    collection: 'motorcycles',
    docId: 'bike_spoof',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'create',
    payload: {
      ownerId: 'user_b',
      nickname: 'Spoofed Bike',
      make: 'Ducati',
      model: 'Monster',
      year: 2023,
      vin: '',
      licensePlate: '',
      engineCc: 937,
      odometer: 1000,
      unit: 'km',
      photoPreset: 'sport',
      notes: ''
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '03_shadow_field_injection',
    collection: 'motorcycles',
    docId: 'bike_shadow',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'create',
    payload: {
      ownerId: 'user_a',
      nickname: 'Shadow Bike',
      make: 'Honda',
      model: 'CB650R',
      year: 2023,
      vin: '',
      licensePlate: '',
      engineCc: 649,
      odometer: 2500,
      unit: 'km',
      photoPreset: 'sport',
      notes: '',
      isAdmin: true
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '04_path_id_poisoning',
    collection: 'motorcycles',
    docId: 'bad$id!with/invalid',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'create',
    payload: { ownerId: 'user_a' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '05_client_timestamp_forgery',
    collection: 'serviceRecords',
    docId: 'rec_forged_time',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'create',
    payload: {
      ownerId: 'user_a',
      bikeId: 'bike_1',
      createdAt: '2020-01-01T00:00:00Z'
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '06_orphaned_service_record',
    collection: 'serviceRecords',
    docId: 'rec_orphan',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'create',
    payload: {
      ownerId: 'user_a',
      bikeId: 'nonexistent_bike_id',
      scheduleId: '',
      serviceDate: '2026-11-20',
      odometerAtService: 5000,
      category: 'Engine Oil',
      title: 'Oil & Filter Change',
      serviceType: 'Routine Maintenance',
      providerName: 'Home Garage',
      technician: 'Self',
      cost: 65,
      partsSummary: 'Motul 7100 10W-40',
      notes: '',
      warrantyMonths: 0
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '07_cross_tenant_schedule_hijack',
    collection: 'maintenanceSchedules',
    docId: 'sched_hijack',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'create',
    payload: {
      ownerId: 'user_a',
      bikeId: 'user_b_bike_id'
    },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '08_immutable_owner_update',
    collection: 'motorcycles',
    docId: 'bike_1',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'update',
    payload: { ownerId: 'user_b' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '09_blanket_users_list_scrape',
    collection: 'users',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'list',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '10_cross_tenant_records_list_scrape',
    collection: 'serviceRecords',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'list_unfiltered',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '11_negative_odometer_poisoning',
    collection: 'motorcycles',
    docId: 'bike_1',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'update',
    payload: { odometer: -999 },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '12_user_profile_role_escalation',
    collection: 'users',
    docId: 'user_a',
    auth: { uid: 'user_a', email_verified: true },
    operation: 'update',
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED'
  }
] as const;
