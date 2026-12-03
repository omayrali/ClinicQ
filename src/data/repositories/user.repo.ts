import { ERROR_MESSAGES } from "@/constants/error.constants";
import { supabase } from "@/data/supabase";
import type { User, UserRole } from "@/models/user.model";
import {
  EmailTakenError,
  InvalidCredentialsError,
  RepositoryError,
  UserNotFoundError,
} from "@/utils/errors";

type ProfileRow = {
  id: string;
  name: string;
  phone: string | null;
  role: UserRole;
  clinic_id: string | null;
};

function toUser(profile: ProfileRow, email: string): User {
  return {
    id: profile.id,
    name: profile.name,
    email,
    phone: profile.phone ?? "",
    role: profile.role,
    clinicId: profile.clinic_id ?? undefined,
  };
}

async function findProfile(id: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new RepositoryError(ERROR_MESSAGES.PROFILE_LOAD_FAILED);
  }

  return data;
}

async function createProfile(
  id: string,
  name: string,
  phone: string,
): Promise<ProfileRow> {
  const { data, error } = await supabase
    .from("profiles")
    .insert({ id, name, phone, role: "patient" })
    .select()
    .single();

  if (error) {
    throw new RepositoryError(ERROR_MESSAGES.PROFILE_SAVE_FAILED);
  }

  return data;
}

async function getSignedInEmail(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new UserNotFoundError();
  }

  return data.user.email ?? "";
}

export async function login(email: string, password: string): Promise<User> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.code === "invalid_credentials") {
      throw new InvalidCredentialsError();
    }
    throw new RepositoryError(error.message);
  }

  let profile = await findProfile(data.user.id);

  if (!profile) {
    const { name, phone } = data.user.user_metadata;
    profile = await createProfile(data.user.id, name ?? "", phone ?? "");
  }

  return toUser(profile, data.user.email ?? email);
}

export async function register(
  name: string,
  email: string,
  phone: string,
  password: string,
): Promise<User> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, phone } },
  });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      throw new EmailTakenError();
    }
    throw new RepositoryError(error.message);
  }

  if (!data.user || !data.session) {
    throw new RepositoryError(ERROR_MESSAGES.ACCOUNT_CREATION_FAILED);
  }

  const profile = await createProfile(data.user.id, name, phone);
  return toUser(profile, data.user.email ?? email);
}

export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new RepositoryError(error.message);
  }
}

export async function getUserById(id: string): Promise<User> {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user || data.user.id !== id) {
    throw new UserNotFoundError();
  }

  const profile = await findProfile(id);

  if (!profile) {
    throw new UserNotFoundError();
  }

  return toUser(profile, data.user.email ?? "");
}

export async function updateUser(
  id: string,
  changes: Partial<Pick<User, "name" | "phone">>,
): Promise<User> {
  const { data, error } = await supabase
    .from("profiles")
    .update(changes)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new RepositoryError(ERROR_MESSAGES.PROFILE_UPDATE_FAILED);
  }

  const email = await getSignedInEmail();
  return toUser(data, email);
}
