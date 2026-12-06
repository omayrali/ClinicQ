import { generateSlots } from "@/features/staff/viewmodels/generateSlots";
import type { DoctorSchedule } from "@/models/schedule.model";

describe("generateSlots", () => {
  test("creates slots only on working days, split by the slot length", () => {
    const schedule: DoctorSchedule = {
      doctorId: "doctor-1",
      slotMinutes: 30,
      workingDays: [{ dayOfWeek: 1, startTime: "09:00", endTime: "10:30" }],
    };
    const days = [
      { date: "2026-12-07", dayOfWeek: 1 },
      { date: "2026-12-08", dayOfWeek: 2 },
    ];
    const now = new Date(2026, 11, 6, 12, 0);

    const slots = generateSlots(schedule, days, now);

    expect(slots).toEqual([
      { doctorId: "doctor-1", date: "2026-12-07", startTime: "09:00", endTime: "09:30" },
      { doctorId: "doctor-1", date: "2026-12-07", startTime: "09:30", endTime: "10:00" },
      { doctorId: "doctor-1", date: "2026-12-07", startTime: "10:00", endTime: "10:30" },
    ]);
  });
});
