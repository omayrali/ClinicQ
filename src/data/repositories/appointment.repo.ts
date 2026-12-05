
import { APPOINTMENT_ERRORS } from "@/constants/error.constants";
import { supabase } from "@/data/supabase";
import type {
  Appointment,
  AppointmentStatus,
} from "@/models/appointment.model";
import {
  AppointmentNotFoundError,
  RepositoryError,
  SlotTakenError,
} from "@/utils/errors";

type AppointmentRow = {
  id: string;
  patient_id: string;
  slot_id: string;
  status: AppointmentStatus;
  created_at: string;
};

type AppointmentWithSlotRow = AppointmentRow & {
  slot: {
    date: string;
    start_time: string;
  };
};

type ProfileRow = {
  id: string;
  name: string;
};

type StaffSlotRow = {
  id: string;
  date: string;
  start_time: string;
  end_time: string;
};

export interface StaffAppointment extends Appointment {
  patientName: string;
  date: string;
  startTime: string;
  endTime: string;
}

function toAppointment(row: AppointmentRow): Appointment {
  return {
    id: row.id,
    patientId: row.patient_id,
    slotId: row.slot_id,
    status: row.status,
    createdAt: row.created_at,
  };
}

function getSlotTime(row: AppointmentWithSlotRow): string {
  return row.slot.date + row.slot.start_time;
}

function toBookingError(
  message: string,
  fallback: string,
): RepositoryError {
  if (message === "slot_taken") {
    return new SlotTakenError();
  }

  return new RepositoryError(fallback);
}


export async function getAppointmentsByPatient(
  patientId: string,
): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from("appointments")
    .select("*, slot:slots(date, start_time)")
    .eq("patient_id", patientId);

  if (error) {
    throw new RepositoryError(APPOINTMENT_ERRORS.LOAD_FAILED);
  }

  const rows = (data ?? []) as unknown as AppointmentWithSlotRow[];

  return rows
    .sort((a, b) => getSlotTime(a).localeCompare(getSlotTime(b)))
    .map(toAppointment);
}


export async function getAppointmentsByDoctor(
  doctorId: string,
  date?: string,
): Promise<Appointment[]> {
  let query = supabase
    .from("appointments")
    .select("*, slot:slots!inner(date, start_time, doctor_id)")
    .eq("slot.doctor_id", doctorId);

  if (date) {
    query = query.eq("slot.date", date);
  }

  const { data, error } = await query;

  if (error) {
    throw new RepositoryError(APPOINTMENT_ERRORS.LOAD_FAILED);
  }

  const rows = (data ?? []) as unknown as AppointmentWithSlotRow[];

  return rows
    .sort((a, b) => getSlotTime(a).localeCompare(getSlotTime(b)))
    .map(toAppointment);
}

export async function getAppointmentById(
  id: string,
): Promise<Appointment> {
  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new RepositoryError(APPOINTMENT_ERRORS.LOAD_FAILED);
  }

  if (!data) {
    throw new AppointmentNotFoundError();
  }

  return toAppointment(data as AppointmentRow);
}


export async function getAllAppointments(): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from("appointments")
    .select("*");

  if (error) {
    throw new RepositoryError(APPOINTMENT_ERRORS.LOAD_FAILED);
  }

  return ((data ?? []) as AppointmentRow[]).map(toAppointment);
}


export async function getStaffAppointments(): Promise<StaffAppointment[]> {
  const { data: appointmentData, error: appointmentError } =
    await supabase
      .from("appointments")
      .select("id, patient_id, slot_id, status, created_at");

  if (appointmentError) {
    throw new RepositoryError(APPOINTMENT_ERRORS.LOAD_FAILED);
  }

  const rows = (appointmentData ?? []) as AppointmentRow[];

  if (rows.length === 0) {
    return [];
  }

  const patientIds = [...new Set(rows.map((row) => row.patient_id))];
  const slotIds = [...new Set(rows.map((row) => row.slot_id))];

  const [
    { data: profiles, error: profilesError },
    { data: slots, error: slotsError },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, name")
      .in("id", patientIds),

    supabase
      .from("slots")
      .select("id, date, start_time, end_time")
      .in("id", slotIds),
  ]);

  if (profilesError || slotsError) {
    throw new RepositoryError(APPOINTMENT_ERRORS.LOAD_FAILED);
  }

  const profileMap = new Map(
    ((profiles ?? []) as ProfileRow[]).map((profile) => [
      profile.id,
      profile.name,
    ]),
  );

  const slotMap = new Map(
    ((slots ?? []) as StaffSlotRow[]).map((slot) => [
      slot.id,
      slot,
    ]),
  );

  const result = rows.map((row): StaffAppointment => {
    const slot = slotMap.get(row.slot_id);

    if (!slot) {
      throw new RepositoryError(APPOINTMENT_ERRORS.LOAD_FAILED);
    }

    return {
      id: row.id,
      patientId: row.patient_id,
      slotId: row.slot_id,
      status: row.status,
      createdAt: row.created_at,
      patientName: profileMap.get(row.patient_id) ?? "Unknown patient",
      date: slot.date,
      startTime: slot.start_time.slice(0, 5),
      endTime: slot.end_time.slice(0, 5),
    };
  });

  return result.sort((a, b) =>
    `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`),
  );
}


export async function bookAppointment(
  slotId: string,
): Promise<Appointment> {
  const { data, error } = await supabase.rpc("book_appointment", {
    p_slot_id: slotId,
  });

  if (error) {
    throw toBookingError(error.message, APPOINTMENT_ERRORS.BOOK_FAILED);
  }

  return toAppointment(data as AppointmentRow);
}


export async function cancelAppointment(id: string): Promise<void> {
  const { error } = await supabase.rpc("cancel_appointment", {
    p_appointment_id: id,
  });

  if (error?.message === "appointment_not_upcoming") {
    throw new RepositoryError(APPOINTMENT_ERRORS.CANNOT_CANCEL);
  }

  if (error) {
    throw toBookingError(error.message, APPOINTMENT_ERRORS.UPDATE_FAILED);
  }
}


export async function rescheduleAppointment(
  id: string,
  newSlotId: string,
): Promise<void> {
  const { error } = await supabase.rpc("reschedule_appointment", {
    p_appointment_id: id,
    p_new_slot_id: newSlotId,
  });

  if (error?.message === "appointment_not_upcoming") {
    throw new RepositoryError(APPOINTMENT_ERRORS.CANNOT_RESCHEDULE);
  }

  if (error) {
    throw toBookingError(error.message, APPOINTMENT_ERRORS.UPDATE_FAILED);
  }
}


export async function completeAppointment(id: string): Promise<void> {
  const { data, error } = await supabase
    .from("appointments")
    .update({ status: "completed" })
    .eq("id", id)
    .eq("status", "upcoming")
    .select("id")
    .maybeSingle();

  if (error) {
    throw new RepositoryError(APPOINTMENT_ERRORS.UPDATE_FAILED);
  }

  if (!data) {
    const appointment = await getAppointmentById(id);

    if (appointment.status !== "upcoming") {
      throw new RepositoryError(
        "Only upcoming appointments can be completed",
      );
    }

    throw new RepositoryError(APPOINTMENT_ERRORS.UPDATE_FAILED);
  }
}
