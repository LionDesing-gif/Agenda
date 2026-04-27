export interface Settings {
  salonName: string;
  phone: string;
  googleReviewUrl: string;
  instagram: string;
  bannerUrl: string;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  startsAt?: boolean;
  duration: number; // in minutes
  image: string;
  nameFontFamily?: string;
  nameColor?: string;
  priceFontFamily?: string;
  priceColor?: string;
}

export interface Appointment {
  id: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  clientName: string;
  clientPhone: string;
  createdAt: string;
}

export interface LoyaltySettings {
  enabled: boolean;
  pointsPerService: number;
  referralBonus: number;
  minPointsToRedeem: number;
  discountPerPoint: number; // e.g., 0.1 means 10 points = R$ 1.00
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  points: number;
  referrals: number;
  referredBy?: string; // phone of the referrer
}

export interface AppData {
  settings: Settings;
  loyaltySettings: LoyaltySettings;
  services: Service[];
  appointments: Appointment[];
  clients: Client[];
}
