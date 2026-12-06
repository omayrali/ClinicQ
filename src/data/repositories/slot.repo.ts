import { SLOT_ERRORS } from "@/constants/error.constants";
import { supabase } from "@/data/supabase";
import type { Slot, SlotStatus } from "@/models/slot.model";
import {
  RepositoryError,
  SlotNotFoundError,
  StaffSlotAddError,
  StaffSlotRemoveError,
  StaffSlotsGenerateError,
  StaffSlotsLoadError,
} from "@/utils/errors";

type SlotRow = {
  id: string;
  doctor_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: SlotStatus;
};

function toSlot(row: SlotRow): Slot {
  return {
    id: row.id,
    doctorId: row.doctor_id,
    date: row.date,
    startTime: row.start_time.slice(0, 5),
    endTime: row.end_time.slice(0, 5),
    status: row.status,
  };
}

export async function getSlots(
  doctorId: string,
  date: string,
): Promise<Slot[]> {
  const { data, error } = await supabase
    .from("slots")
    .select("*")
    .eq("doctor_id", doctorId)
    .eq("date", date)
    .order("start_time");

  if (error) {
    throw new StaffSlotsLoadError();
  }

  return data.map(toSlot);
}

export async function addSlot(
  slot: Omit<Slot, "id" | "status">,
): Promise<void> {
  const { error } = await supabase.from("slots").insert({
    doctor_id: slot.doctorId,
    date: slot.date,
    start_time: slot.startTime,
    end_time: slot.endTime,
  });

  if (error) {
    throw new StaffSlotAddError();
  }
}

export async function addSlots(
  newSlots: Omit<Slot, "id" | "status">[],
): Promise<number> {
  if (newSlots.length === 0) {
    return 0;
  }

  const { data, error } = await supabase
    .from("slots")
    .upsert(
      newSlots.map((slot) => ({
        doctor_id: slot.doctorId,
        date: slot.date,
        start_time: slot.startTime,
        end_time: slot.endTime,
      })),
      { onConflict: "doctor_id,date,start_time", ignoreDuplicates: true },
    )
    .select();

  if (error) {
    throw new StaffSlotsGenerateError();
  }

  return data.length;
}

export async function removeAvailableSlots(
  doctorId: string,
  fromDate: string,
  toDate: string,
): Promise<void> {
  const { error } = await supabase
    .from("slots")
    .delete()
    .eq("doctor_id", doctorId)
    .eq("status", "available")
    .gte("date", fromDate)
    .lte("date", toDate);

  if (error) {
    throw new StaffSlotsGenerateError();
  }
}

export async function removeSlot(slotId: string): Promise<void> {
  const { data, error } = await supabase
    .from("slots")
    .delete()
    .eq("id", slotId)
    .neq("status", "booked")
    .select();

  if (error || data.length === 0) {
    throw new StaffSlotRemoveError();
  }
}

export async function getSlotsByDoctor(doctorId: string): Promise<Slot[]> {
  const { data, error } = await supabase
    .from("slots")
    .select("*")
    .eq("doctor_id", doctorId)
    .order("date")
    .order("start_time");

  if (error) {
    throw new RepositoryError(SLOT_ERRORS.LOAD_FAILED);
  }

  return data.map(toSlot);
}

export async function getSlotById(slotId: string): Promise<Slot> {
  const { data, error } = await supabase
    .from("slots")
    .select("*")
    .eq("id", slotId)
    .maybeSingle();

  if (error) {
    throw new RepositoryError(SLOT_ERRORS.LOAD_FAILED);
  }

  if (!data) {
    throw new SlotNotFoundError();
  }

  return toSlot(data);
}

export async function setSlotStatus(
  slotId: string,
  status: SlotStatus,
): Promise<void> {
  const { data, error } = await supabase
    .from("slots")
    .update({ status })
    .eq("id", slotId)
    .select();

  if (error || data.length === 0) {
    throw new RepositoryError(SLOT_ERRORS.UPDATE_FAILED);
  }
}

async function changeSlotStatus(
  slotId: string,
  from: SlotStatus,
  to: SlotStatus,
): Promise<void> {
  const { data, error } = await supabase
    .from("slots")
    .update({ status: to })
    .eq("id", slotId)
    .eq("status", from)
    .select();

  if (error || data.length === 0) {
    throw new RepositoryError(SLOT_ERRORS.UPDATE_FAILED);
  }
}

export async function blockSlot(slotId: string): Promise<void> {
  await changeSlotStatus(slotId, "available", "blocked");
}

export async function unblockSlot(slotId: string): Promise<void> {
  await changeSlotStatus(slotId, "blocked", "available");
}
