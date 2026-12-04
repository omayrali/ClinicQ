import { useSession } from "@/context/SessionContext";
import { login, loginWithGoogle } from "@/data/repositories/user.repo";
import { loginSchema } from "@/features/auth/schemas/loginSchema";
import { getErrorMessage, InvalidCredentialsError } from "@/utils/errors";
import { useRouter } from "expo-router";
import { useState } from "react";
import { z } from "zod";

export function useLogin() {
  const router = useRouter();
  const { signIn } = useSession();

  const [email, setEmailValue] = useState("");
  const [password, setPasswordValue] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  function setEmail(value: string) {
    setEmailValue(value);
    setEmailError("");
    setFormError("");
  }

  function setPassword(value: string) {
    setPasswordValue(value);
    setPasswordError("");
    setFormError("");
  }

  async function submit() {
    const result = loginSchema.safeParse({ email, password });

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;
      setEmailError(errors.email?.[0] ?? "");
      setPasswordError(errors.password?.[0] ?? "");
      return;
    }

    setLoading(true);

    try {
      const user = await login(result.data.email, result.data.password);
      signIn(user);
      router.replace("/");
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        setPasswordError(error.message);
      } else {
        setFormError(getErrorMessage(error));
      }
      setLoading(false);
    }
  }

  async function submitGoogle() {
    setLoading(true);
    setFormError("");

    try {
      const user = await loginWithGoogle();

      if (!user) {
        setLoading(false);
        return;
      }

      signIn(user);
      router.replace("/");
    } catch (error) {
      setFormError(getErrorMessage(error));
      setLoading(false);
    }
  }

  return {
    email,
    setEmail,
    password,
    setPassword,
    emailError,
    passwordError,
    formError,
    loading,
    submit,
    submitGoogle,
  };
}
