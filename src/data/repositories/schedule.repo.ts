import { supabase } from "@/data/supabase";
import type { DoctorSchedule, WorkingDay } from "@/models/schedule.model";
import {
  StaffScheduleLoadError,
  StaffScheduleUpdateError,
} from "@/utils/errors";

type ScheduleRow = {
  doctor_id: string;
  slot_minutes: number;
  working_days: WorkingDay[];
};

function toSchedule(row: ScheduleRow): DoctorSchedule {
  return {
    doctorId: row.doctor_id,
    slotMinutes: row.slot_minutes,
    workingDays: row.working_days.map((day) => ({ ...day })),
  };
}

export async function getSchedule(doctorId: string): Promise<DoctorSchedule> {
  const { data, error } = await supabase
    .from("doctor_schedules")
    .select("*")
    .eq("doctor_id", doctorId)
    .maybeSingle();

  if (error || !data) {
    throw new StaffScheduleLoadError();
  }

  return toSchedule(data);
}

export async function updateSchedule(updated: DoctorSchedule): Promise<void> {
  const { data, error } = await supabase
    .from("doctor_schedules")
    .update({
      slot_minutes: updated.slotMinutes,
      working_days: updated.workingDays,
    })
    .eq("doctor_id", updated.doctorId)
    .select();

  if (error || data.length === 0) {
    throw new StaffScheduleUpdateError();
  }
}
