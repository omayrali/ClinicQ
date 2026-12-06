import { DOCTOR_ERRORS } from "@/constants/error.constants";
import { supabase } from "@/data/supabase";
import type { Doctor, Gender } from "@/models/doctor.model";
import { DoctorNotFoundError, RepositoryError } from "@/utils/errors";
import { File } from "expo-file-system";

type DoctorRow = {
  id: string;
  clinic_id: string;
  name: string;
  gender: Gender | null;
  specialty: string;
  bio: string;
  photo_url: string | null;
  consultation_fee: number;
  years_of_experience: number;
  rating: number | null;
};

function toDoctor(row: DoctorRow): Doctor {
  return {
    id: row.id,
    name: row.name,
    gender: row.gender ?? undefined,
    specialty: row.specialty,
    bio: row.bio,
    photoUrl: row.photo_url ?? undefined,
    consultationFee: Number(row.consultation_fee),
    yearsOfExperience: row.years_of_experience,
    clinicId: row.clinic_id,
    rating: row.rating === null ? undefined : Number(row.rating),
  };
}

export async function getDoctors(): Promise<Doctor[]> {
  const { data, error } = await supabase
    .from("doctors")
    .select("*")
    .order("name");

  if (error) {
    throw new RepositoryError(DOCTOR_ERRORS.LOAD_FAILED);
  }

  return data.map(toDoctor);
}

export async function getDoctorById(id: string): Promise<Doctor> {
  const { data, error } = await supabase
    .from("doctors")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new RepositoryError(DOCTOR_ERRORS.LOAD_FAILED);
  }

  if (!data) {
    throw new DoctorNotFoundError();
  }

  return toDoctor(data);
}

export async function getDoctorByClinicId(clinicId: string): Promise<Doctor> {
  const { data, error } = await supabase
    .from("doctors")
    .select("*")
    .eq("clinic_id", clinicId)
    .maybeSingle();

  if (error) {
    throw new RepositoryError(DOCTOR_ERRORS.LOAD_FAILED);
  }

  if (!data) {
    throw new DoctorNotFoundError();
  }

  return toDoctor(data);
}

export async function updateDoctor(
  id: string,
  changes: Partial<Omit<Doctor, "id" | "clinicId">>,
): Promise<Doctor> {
  const row = {
    name: changes.name,
    specialty: changes.specialty,
    bio: changes.bio,
    photo_url: changes.photoUrl,
    consultation_fee: changes.consultationFee,
    years_of_experience: changes.yearsOfExperience,
    rating: changes.rating,
  };

  const { data, error } = await supabase
    .from("doctors")
    .update(row)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error || !data) {
    throw new RepositoryError(DOCTOR_ERRORS.UPDATE_FAILED);
  }

  return toDoctor(data);
}

export async function uploadDoctorPhoto(
  doctorId: string,
  imageUri: string,
): Promise<string> {
  try {
    const buffer = await new File(imageUri).arrayBuffer();

    if (buffer.byteLength < 100) {
      throw new RepositoryError(DOCTOR_ERRORS.PHOTO_UPLOAD_FAILED);
    }

    const path = `${doctorId}/photo.jpg`;

    const { error } = await supabase.storage
      .from("doctor-images")
      .upload(path, buffer, { contentType: "image/jpeg", upsert: true });

    if (error) {
      throw new RepositoryError(DOCTOR_ERRORS.PHOTO_UPLOAD_FAILED);
    }

    const { data } = supabase.storage.from("doctor-images").getPublicUrl(path);

    return `${data.publicUrl}?v=${Date.now()}`;
  } catch {
    throw new RepositoryError(DOCTOR_ERRORS.PHOTO_UPLOAD_FAILED);
  }
}
