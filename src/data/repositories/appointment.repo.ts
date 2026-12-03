import { APPOINTMENT_ERRORS } from "@/constants/error.constants";
import { appointments } from "@/data/mock/appointments.mock";
import { supabase } from "@/data/supabase";
import type { Appointment, AppointmentStatus } from "@/models/appointment.model";
import {
  AppointmentNotFoundError,
  RepositoryError,
  SlotTakenError,
} from "@/utils/errors";
import { findSlot } from "./slot.repo";

type AppointmentRow = {
  id: string;
  patient_id: string;
  slot_id: string;
  status: AppointmentStatus;
  created_at: string;
};

type AppointmentWithSlotRow = AppointmentRow & {
  slot: { date: string; start_time: string };
};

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

function toBookingError(message: string, fallback: string): RepositoryError {
  if (message === "slot_taken") {
    return new SlotTakenError();
  }

  return new RepositoryError(fallback);
}

function findAppointment(id: string): Appointment {
  const appointment = appointments.find((a) => a.id === id);

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  return appointment;
}

function sortByTime(list: Appointment[]): Appointment[] {
  const key = (a: Appointment) => {
    const slot = findSlot(a.slotId);
    return slot.date + slot.startTime;
  };

  return list.sort((a, b) => key(a).localeCompare(key(b)));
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

  return data
    .sort((a, b) => getSlotTime(a).localeCompare(getSlotTime(b)))
    .map(toAppointment);
}

export async function getAppointmentsByDoctor(
  doctorId: string,
  date?: string,
): Promise<Appointment[]> {
  return sortByTime(
    appointments
      .filter((a) => {
        const slot = findSlot(a.slotId);
        return slot.doctorId === doctorId && (!date || slot.date === date);
      })
      .map((a) => ({ ...a })),
  );
}

export async function getAppointmentById(id: string): Promise<Appointment> {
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

  return toAppointment(data);
}

export async function getAllAppointments(): Promise<Appointment[]> {
  return [...appointments].map((appointments) => ({ ...appointments }));
}

export async function bookAppointment(slotId: string): Promise<Appointment> {
  const { data, error } = await supabase.rpc("book_appointment", {
    p_slot_id: slotId,
  });

  if (error) {
    throw toBookingError(error.message, APPOINTMENT_ERRORS.BOOK_FAILED);
  }

  return toAppointment(data);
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
  const appointment = findAppointment(id);

  if (appointment.status !== "upcoming") {
    throw new Error("Only upcoming appointments can be completed");
  }

  appointment.status = "completed";
}
