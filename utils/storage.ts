/**
 * DFMS Fleet Pro - Data Storage Layer
 * @author Deon (Mr.Deee)
 * @copyright 2026 DFMS Fleet Pro. All rights reserved.
 * @version 1.0.0
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

// Types for the app's data models
export interface FuelEntry {
  id: string;
  date: string;
  liters: number;
  cost: number;
  mileage: number;
  station?: string;
  photoUri?: string;
  createdAt: string;
}

export interface MileageEntry {
  id: string;
  date: string;
  reading: number;
  photoUri?: string;
  note?: string;
  type: 'start' | 'end' | 'checkpoint';
  createdAt: string;
}

export interface DailyCheckEntry {
  id: string;
  date: string;
  checks: {
    brakes: boolean | null;
    lights: boolean | null;
    tires: boolean | null;
    fluids: boolean | null;
    mirrors: boolean | null;
    wipers: boolean | null;
    horn: boolean | null;
    seatbelts: boolean | null;
  };
  notes: Record<string, string>;
  overallStatus: 'pass' | 'fail' | 'pending';
  createdAt: string;
}

export interface IncidentReport {
  id: string;
  date: string;
  type: 'accident' | 'breakdown' | 'damage' | 'theft' | 'other';
  description: string;
  location?: { lat: number; lng: number };
  photos: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'reported' | 'in-progress' | 'resolved';
  createdAt: string;
}

export interface VehicleInspection {
  id: string;
  date: string;
  photos: { id: string; uri: string; area: string }[];
  notes: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface VehicleInfo {
  id: string;
  name: string;
  plate: string;
  make: string;
  model: string;
  year: number;
  mileage: number;
  fuelType: 'petrol' | 'diesel' | 'electric' | 'hybrid';
  lastService?: string;
  nextService?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'driver' | 'manager' | 'admin';
  vehicleId?: string;
  avatar?: string;
  createdAt: string;
}

export interface AppStats {
  totalFuelSpent: number;
  totalMileage: number;
  checksCompleted: number;
  incidentsReported: number;
  avgFuelEfficiency: number;
  lastUpdated: string;
}

// Storage keys - DFMS Fleet Pro by Deon (Mr.Deee)
const STORAGE_KEYS = {
  USER_PROFILE: '@dfms_user',
  VEHICLE_INFO: '@dfms_vehicle',
  FUEL_ENTRIES: '@dfms_fuel',
  MILEAGE_ENTRIES: '@dfms_mileage',
  DAILY_CHECKS: '@dfms_checks',
  INCIDENTS: '@dfms_incidents',
  INSPECTIONS: '@dfms_inspections',
  APP_STATS: '@dfms_stats',
  SETTINGS: '@dfms_settings',
};

// Generate unique IDs
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Generic storage helpers
async function getItem<T>(key: string): Promise<T | null> {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return null;
  }
}

async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key}:`, error);
  }
}

async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing ${key}:`, error);
  }
}

// User Profile
export const userStorage = {
  get: () => getItem<UserProfile>(STORAGE_KEYS.USER_PROFILE),
  set: (profile: UserProfile) => setItem(STORAGE_KEYS.USER_PROFILE, profile),
  clear: () => removeItem(STORAGE_KEYS.USER_PROFILE),
};

// Vehicle Info
export const vehicleStorage = {
  get: () => getItem<VehicleInfo>(STORAGE_KEYS.VEHICLE_INFO),
  set: (vehicle: VehicleInfo) => setItem(STORAGE_KEYS.VEHICLE_INFO, vehicle),
  clear: () => removeItem(STORAGE_KEYS.VEHICLE_INFO),
};

// Fuel Entries
export const fuelStorage = {
  getAll: async (): Promise<FuelEntry[]> => {
    const entries = await getItem<FuelEntry[]>(STORAGE_KEYS.FUEL_ENTRIES);
    return entries || [];
  },
  add: async (entry: Omit<FuelEntry, 'id' | 'createdAt'>): Promise<FuelEntry> => {
    const entries = await fuelStorage.getAll();
    const newEntry: FuelEntry = {
      ...entry,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    entries.unshift(newEntry);
    await setItem(STORAGE_KEYS.FUEL_ENTRIES, entries);
    return newEntry;
  },
  remove: async (id: string): Promise<void> => {
    const entries = await fuelStorage.getAll();
    const filtered = entries.filter((e) => e.id !== id);
    await setItem(STORAGE_KEYS.FUEL_ENTRIES, filtered);
  },
  clear: () => removeItem(STORAGE_KEYS.FUEL_ENTRIES),
};

// Mileage Entries
export const mileageStorage = {
  getAll: async (): Promise<MileageEntry[]> => {
    const entries = await getItem<MileageEntry[]>(STORAGE_KEYS.MILEAGE_ENTRIES);
    return entries || [];
  },
  add: async (entry: Omit<MileageEntry, 'id' | 'createdAt'>): Promise<MileageEntry> => {
    const entries = await mileageStorage.getAll();
    const newEntry: MileageEntry = {
      ...entry,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    entries.unshift(newEntry);
    await setItem(STORAGE_KEYS.MILEAGE_ENTRIES, entries);
    return newEntry;
  },
  getLatest: async (): Promise<MileageEntry | null> => {
    const entries = await mileageStorage.getAll();
    return entries[0] || null;
  },
  clear: () => removeItem(STORAGE_KEYS.MILEAGE_ENTRIES),
};

// Daily Checks
export const checkStorage = {
  getAll: async (): Promise<DailyCheckEntry[]> => {
    const entries = await getItem<DailyCheckEntry[]>(STORAGE_KEYS.DAILY_CHECKS);
    return entries || [];
  },
  add: async (entry: Omit<DailyCheckEntry, 'id' | 'createdAt'>): Promise<DailyCheckEntry> => {
    const entries = await checkStorage.getAll();
    const newEntry: DailyCheckEntry = {
      ...entry,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    entries.unshift(newEntry);
    await setItem(STORAGE_KEYS.DAILY_CHECKS, entries);
    return newEntry;
  },
  getTodayCheck: async (): Promise<DailyCheckEntry | null> => {
    const entries = await checkStorage.getAll();
    const today = new Date().toISOString().split('T')[0];
    return entries.find((e) => e.date === today) || null;
  },
  clear: () => removeItem(STORAGE_KEYS.DAILY_CHECKS),
};

// Incidents
export const incidentStorage = {
  getAll: async (): Promise<IncidentReport[]> => {
    const entries = await getItem<IncidentReport[]>(STORAGE_KEYS.INCIDENTS);
    return entries || [];
  },
  add: async (entry: Omit<IncidentReport, 'id' | 'createdAt'>): Promise<IncidentReport> => {
    const entries = await incidentStorage.getAll();
    const newEntry: IncidentReport = {
      ...entry,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    entries.unshift(newEntry);
    await setItem(STORAGE_KEYS.INCIDENTS, entries);
    return newEntry;
  },
  updateStatus: async (id: string, status: IncidentReport['status']): Promise<void> => {
    const entries = await incidentStorage.getAll();
    const index = entries.findIndex((e) => e.id === id);
    if (index !== -1) {
      entries[index].status = status;
      await setItem(STORAGE_KEYS.INCIDENTS, entries);
    }
  },
  clear: () => removeItem(STORAGE_KEYS.INCIDENTS),
};

// Inspections
export const inspectionStorage = {
  getAll: async (): Promise<VehicleInspection[]> => {
    const entries = await getItem<VehicleInspection[]>(STORAGE_KEYS.INSPECTIONS);
    return entries || [];
  },
  add: async (entry: Omit<VehicleInspection, 'id' | 'createdAt'>): Promise<VehicleInspection> => {
    const entries = await inspectionStorage.getAll();
    const newEntry: VehicleInspection = {
      ...entry,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    entries.unshift(newEntry);
    await setItem(STORAGE_KEYS.INSPECTIONS, entries);
    return newEntry;
  },
  clear: () => removeItem(STORAGE_KEYS.INSPECTIONS),
};

// App Stats
export const statsStorage = {
  get: async (): Promise<AppStats> => {
    const stats = await getItem<AppStats>(STORAGE_KEYS.APP_STATS);
    return stats || {
      totalFuelSpent: 0,
      totalMileage: 0,
      checksCompleted: 0,
      incidentsReported: 0,
      avgFuelEfficiency: 0,
      lastUpdated: new Date().toISOString(),
    };
  },
  update: async (updates: Partial<AppStats>): Promise<void> => {
    const current = await statsStorage.get();
    await setItem(STORAGE_KEYS.APP_STATS, {
      ...current,
      ...updates,
      lastUpdated: new Date().toISOString(),
    });
  },
  recalculate: async (): Promise<AppStats> => {
    const [fuel, mileage, checks, incidents] = await Promise.all([
      fuelStorage.getAll(),
      mileageStorage.getAll(),
      checkStorage.getAll(),
      incidentStorage.getAll(),
    ]);

    const totalFuelSpent = fuel.reduce((sum, e) => sum + (e.cost || 0), 0);
    const totalLiters = fuel.reduce((sum, e) => sum + (e.liters || 0), 0);
    
    const mileageReadings = mileage.map((m) => m.reading).sort((a, b) => a - b);
    const totalMileage = mileageReadings.length > 1 
      ? mileageReadings[mileageReadings.length - 1] - mileageReadings[0] 
      : 0;

    const avgFuelEfficiency = totalLiters > 0 ? totalMileage / totalLiters : 0;

    const stats: AppStats = {
      totalFuelSpent,
      totalMileage,
      checksCompleted: checks.length,
      incidentsReported: incidents.length,
      avgFuelEfficiency: Math.round(avgFuelEfficiency * 10) / 10,
      lastUpdated: new Date().toISOString(),
    };

    await setItem(STORAGE_KEYS.APP_STATS, stats);
    return stats;
  },
};

// Clear all data
export const clearAllData = async (): Promise<void> => {
  await Promise.all([
    userStorage.clear(),
    vehicleStorage.clear(),
    fuelStorage.clear(),
    mileageStorage.clear(),
    checkStorage.clear(),
    incidentStorage.clear(),
    inspectionStorage.clear(),
    removeItem(STORAGE_KEYS.APP_STATS),
    removeItem(STORAGE_KEYS.SETTINGS),
  ]);
};

// Initialize with demo data
export const initializeDemoData = async (): Promise<void> => {
  const today = new Date();
  const formatDate = (d: Date) => d.toISOString().split('T')[0];

  // Demo vehicle
  await vehicleStorage.set({
    id: 'demo-vehicle',
    name: 'Company Truck #1',
    plate: 'ABC-1234',
    make: 'Ford',
    model: 'Transit',
    year: 2023,
    mileage: 45678,
    fuelType: 'diesel',
    lastService: formatDate(new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)),
    nextService: formatDate(new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000)),
  });

  // Demo fuel entries
  for (let i = 0; i < 7; i++) {
    const date = new Date(today.getTime() - i * 3 * 24 * 60 * 60 * 1000);
    await fuelStorage.add({
      date: formatDate(date),
      liters: 40 + Math.random() * 20,
      cost: 80 + Math.random() * 40,
      mileage: 45678 - i * 350,
      station: ['Shell', 'BP', 'Mobil', 'Chevron'][i % 4],
    });
  }

  // Demo mileage entries
  for (let i = 0; i < 14; i++) {
    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    await mileageStorage.add({
      date: formatDate(date),
      reading: 45678 - i * 120,
      type: i % 2 === 0 ? 'start' : 'end',
    });
  }

  // Demo daily checks
  for (let i = 0; i < 5; i++) {
    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    await checkStorage.add({
      date: formatDate(date),
      checks: {
        brakes: true,
        lights: true,
        tires: i !== 2,
        fluids: true,
        mirrors: true,
        wipers: true,
        horn: true,
        seatbelts: true,
      },
      notes: i === 2 ? { tires: 'Front left tire low pressure' } : {},
      overallStatus: i === 2 ? 'fail' : 'pass',
    });
  }

  await statsStorage.recalculate();
};
