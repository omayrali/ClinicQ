import { CLINIC_ERRORS } from "@/constants/error.constants";
import { supabase } from "@/data/supabase";
import type { Clinic, NearbyClinic } from "@/models/clinic.model";
import { ClinicNotFoundError, RepositoryError } from "@/utils/errors";
import { getDoctorById } from "./doctor.repo";

type ClinicRow = {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
};

type NearbyClinicRow = ClinicRow & {
  latitude: number;
  longitude: number;
  distance_km: number;
};

function toClinic(row: ClinicRow): Clinic {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    phone: row.phone ?? undefined,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
  };
}

function toNearbyClinic(row: NearbyClinicRow): NearbyClinic {
  return {
    ...toClinic(row),
    latitude: row.latitude,
    longitude: row.longitude,
    distanceKm: row.distance_km,
  };
}

export async function getClinics(): Promise<Clinic[]> {
  const { data, error } = await supabase
    .from("clinics_with_coordinates")
    .select("*")
    .order("name");

  if (error) {
    throw new RepositoryError(CLINIC_ERRORS.LOAD_FAILED);
  }

  return data.map(toClinic);
}

export async function getClinicById(id: string): Promise<Clinic> {
  const { data, error } = await supabase
    .from("clinics_with_coordinates")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new RepositoryError(CLINIC_ERRORS.LOAD_FAILED);
  }

  if (!data) {
    throw new ClinicNotFoundError();
  }

  return toClinic(data);
}

export async function getClinicByDoctorId(doctorId: string): Promise<Clinic> {
  const doctor = await getDoctorById(doctorId);
  return getClinicById(doctor.clinicId);
}

export async function getNearbyClinics(
  latitude: number,
  longitude: number,
): Promise<NearbyClinic[]> {
  const { data, error } = await supabase.rpc("clinics_near", {
    p_lat: latitude,
    p_lng: longitude,
  });

  if (error) {
    throw new RepositoryError(CLINIC_ERRORS.LOAD_FAILED);
  }

  return data.map(toNearbyClinic);
}
