
export interface PartDetail {
  name: string;
  price: number;
}

export interface ServiceRecord {
  id: string;
  date: string;
  odometer: number;
  maintenanceType: string;
  partsReplaced: PartDetail[];
  laborCost: number;
  totalCost: number;
  notes: string;
  nextServiceDate?: string;
  nextServiceOdometer?: number;
  paymentStatus: 'paid' | 'unpaid';
  paymentDate?: string;
}

export interface Car {
  id: string;
  plateNumber: string;
  ownerName: string;
  ownerPhone: string;
  carModel: string;
  records: ServiceRecord[];
}

export interface AppSettings {
  appName: string;
  storageKey: string;
  backupInterval: 'daily' | 'weekly' | 'manual';
  backupHour: number;
  oneDriveSync: boolean;
  localFolderSync: boolean; // ميزة المزامنة مع مجلد محلي
  greenApiInstanceId: string;
  greenApiToken: string;
  useGreenApi: boolean;
  footerText: string;
}

export type ViewState = 'HOME' | 'ADD_CAR' | 'CAR_DETAILS' | 'REPORT' | 'DAILY_REPORT' | 'SETTINGS' | 'ACCOUNT_STATEMENT' | 'DUE_PAYMENTS';
