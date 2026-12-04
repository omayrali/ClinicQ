export interface Clinic {
  id: string;
  name: string;
  address: string;
  phone?: string;
  latitude?: number;
  longitude?: number;
}

export interface NearbyClinic extends Clinic {
  latitude: number;
  longitude: number;
  distanceKm: number;
}
