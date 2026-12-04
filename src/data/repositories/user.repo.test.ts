import { login, register } from "@/data/repositories/user.repo";
import { supabase } from "@/data/supabase";
import { EmailTakenError, InvalidCredentialsError } from "@/utils/errors";

jest.mock("@/data/supabase", () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      signUp: jest.fn(),
    },
  },
}));
jest.mock("@/data/repositories/googleCalendar.repo", () => ({}));
jest.mock("expo-web-browser", () => ({}));

describe("login", () => {
  test("rejects a wrong email or password", async () => {
    (supabase.auth.signInWithPassword as jest.Mock).mockResolvedValue({
      data: { user: null, session: null },
      error: { code: "invalid_credentials", message: "Invalid login credentials" },
    });

    await expect(login("omar@example.com", "wrong-password")).rejects.toThrow(
      InvalidCredentialsError,
    );
  });
});

describe("register", () => {
  test("rejects an email that is already registered", async () => {
    (supabase.auth.signUp as jest.Mock).mockResolvedValue({
      data: { user: null, session: null },
      error: { code: "user_already_exists", message: "User already registered" },
    });

    await expect(
      register("Omar", "omar@example.com", "01012345678", "password123"),
    ).rejects.toThrow(EmailTakenError);
  });
});
