import type { DoctorSchedule } from "@/models/schedule.model";
import type { Slot } from "@/models/slot.model";

type NewSlot = Omit<Slot, "id" | "status">;
type ScheduleDay = { date: string; dayOfWeek: number };

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTime(totalMinutes: number): string {
  return `${pad(Math.floor(totalMinutes / 60))}:${pad(totalMinutes % 60)}`;
}

function toDateString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function generateSlots(
  schedule: DoctorSchedule,
  days: ScheduleDay[],
  now: Date = new Date(),
): NewSlot[] {
  const today = toDateString(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const slots: NewSlot[] = [];

  for (const day of days) {
    const workingDay = schedule.workingDays.find(
      (working) => working.dayOfWeek === day.dayOfWeek,
    );

    if (!workingDay) {
      continue;
    }

    const closing = toMinutes(workingDay.endTime);

    for (
      let start = toMinutes(workingDay.startTime);
      start + schedule.slotMinutes <= closing;
      start += schedule.slotMinutes
    ) {
      const alreadyPassed = day.date === today && start <= nowMinutes;

      if (!alreadyPassed) {
        slots.push({
          doctorId: schedule.doctorId,
          date: day.date,
          startTime: toTime(start),
          endTime: toTime(start + schedule.slotMinutes),
        });
      }
    }
  }

  return slots;
}
