import { SLOT_ERRORS } from "@/constants/error.constants";
import { slots } from "@/data/mock/slots.mock";
import { supabase } from "@/data/supabase";
import type { Slot, SlotStatus } from "@/models/slot.model";
import { RepositoryError, SlotNotFoundError } from "@/utils/errors";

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

export function findSlot(slotId: string): Slot {
  const slot = slots.find((s) => s.id === slotId);
  if (!slot) throw new Error("Slot not found");
  return slot;
}

function sortByTime(list: Slot[]): Slot[] {
  return list.sort((a, b) =>
    (a.date + a.startTime).localeCompare(b.date + b.startTime),
  );
}

export async function getSlots(
  doctorId: string,
  date: string,
): Promise<Slot[]> {
  return sortByTime(
    slots
      .filter((s) => s.doctorId === doctorId && s.date === date)
      .map((s) => ({ ...s })),
  );
}

export async function addSlot(
  slot: Omit<Slot, "id" | "status">,
): Promise<void> {
  const id = `${slot.doctorId}_${slot.date}_${slot.startTime}`;

  if (slots.some((existing) => existing.id === id)) {
    throw new Error("Slot already exists");
  }

  slots.push({ ...slot, id, status: "available" });
}

export async function removeSlot(slotId: string): Promise<void> {
  const slot = findSlot(slotId);

  if (slot.status === "booked") {
    throw new Error("Booked slots cannot be removed");
  }

  slots.splice(slots.indexOf(slot), 1);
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

export async function blockSlot(slotId: string): Promise<void> {
  const slot = findSlot(slotId);

  if (slot.status !== "available") {
    throw new Error("Only available slots can be blocked");
  }

  slot.status = "blocked";
}

export async function unblockSlot(slotId: string): Promise<void> {
  const slot = findSlot(slotId);

  if (slot.status !== "blocked") {
    throw new Error("Slot is not blocked");
  }

  slot.status = "available";
}
