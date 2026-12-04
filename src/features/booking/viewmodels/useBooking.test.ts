import {
  getAvailableDates,
  groupSlotsByPartOfDay,
} from "@/features/booking/viewmodels/useBooking";
import type { Slot, SlotStatus } from "@/models/slot.model";

jest.mock("@/data/supabase", () => ({ supabase: {} }));
jest.mock("@/services/localNotification.service", () => ({}));

function makeSlot(
  id: string,
  date: string,
  startTime: string,
  status: SlotStatus = "available",
): Slot {
  return { id, doctorId: "doctor-1", date, startTime, endTime: startTime, status };
}

describe("getAvailableDates", () => {
  test("returns unique future dates that still have an available slot, sorted", () => {
    const slots = [
      makeSlot("1", "2026-12-12", "09:00"),
      makeSlot("2", "2026-12-10", "10:00"),
      makeSlot("3", "2026-12-12", "11:00"),
      makeSlot("4", "2026-12-11", "09:00", "booked"),
      makeSlot("5", "2026-12-01", "09:00"),
    ];

    expect(getAvailableDates(slots, "2026-12-04")).toEqual([
      "2026-12-10",
      "2026-12-12",
    ]);
  });
});

describe("groupSlotsByPartOfDay", () => {
  test("groups slots into morning, afternoon and evening and drops empty groups", () => {
    const slots = [
      makeSlot("1", "2026-12-10", "14:30"),
      makeSlot("2", "2026-12-10", "09:00"),
      makeSlot("3", "2026-12-10", "08:00"),
      makeSlot("4", "2026-12-10", "13:00"),
    ];

    const groups = groupSlotsByPartOfDay(slots);

    expect(groups.map((group) => group.title)).toEqual(["Morning", "Afternoon"]);
    expect(groups[0].slots.map((slot) => slot.startTime)).toEqual(["08:00", "09:00"]);
    expect(groups[1].slots.map((slot) => slot.startTime)).toEqual(["13:00", "14:30"]);
  });
});
