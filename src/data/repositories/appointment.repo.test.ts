import { bookAppointment } from "@/data/repositories/appointment.repo";
import { supabase } from "@/data/supabase";
import { SlotTakenError } from "@/utils/errors";

jest.mock("@/data/supabase", () => ({ supabase: { rpc: jest.fn() } }));

describe("bookAppointment", () => {
  test("rejects booking a slot that is already taken", async () => {
    (supabase.rpc as jest.Mock).mockResolvedValue({
      data: null,
      error: { message: "slot_taken" },
    });

    await expect(bookAppointment("slot-1")).rejects.toThrow(SlotTakenError);
  });
});
