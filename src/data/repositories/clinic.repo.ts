import { CLINIC_ERRORS } from "@/constants/error.constants";
import { supabase } from "@/data/supabase";
import type { Clinic } from "@/models/clinic.model";
import { ClinicNotFoundError, RepositoryError } from "@/utils/errors";
import { getDoctorById } from "./doctor.repo";

type ClinicRow = {
  id: string;
  name: string;
  address: string;
  phone: string | null;
};

function toClinic(row: ClinicRow): Clinic {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    phone: row.phone ?? undefined,
  };
}

export async function getClinics(): Promise<Clinic[]> {
  const { data, error } = await supabase
    .from("clinics")
    .select("*")
    .order("name");

  if (error) {
    throw new RepositoryError(CLINIC_ERRORS.LOAD_FAILED);
  }

  return data.map(toClinic);
}

export async function getClinicById(id: string): Promise<Clinic> {
  const { data, error } = await supabase
    .from("clinics")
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
