export type Gender = "male" | "female";

export interface Doctor {
  id: string;
  name: string;
  gender?: Gender;
  specialty: string;
  bio: string;
  photoUrl?: string;
  consultationFee: number;
  yearsOfExperience: number;
  clinicId: string;
  rating?: number;
}