import { GENERIC_ERRORS } from "@/constants/error.constants";
import {
  requestPasswordReset,
  resetPassword,
} from "@/data/repositories/user.repo";
import { forgotPasswordSchema } from "@/features/auth/schemas/forgotPasswordSchema";
import { resetPasswordSchema } from "@/features/auth/schemas/resetPasswordSchema";
import { InvalidResetCodeError } from "@/utils/errors";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { z } from "zod";

type Step = "email" | "reset";
type Field = "email" | "code" | "password" | "confirmPassword";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const emptyValues: Values = {
  email: "",
  code: "",
  password: "",
  confirmPassword: "",
};

function getMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : GENERIC_ERRORS.SOMETHING_WENT_WRONG;
}

export function useForgotPassword() {
  const router = useRouter();

  const [step, setStep] = useState<Step>("email");
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  function setValue(field: Field, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError("");
  }

  async function sendCode() {
    const result = forgotPasswordSchema.safeParse({ email: values.email });

    if (!result.success) {
      const fieldErrors = z.flattenError(result.error).fieldErrors;
      setErrors({ email: fieldErrors.email?.[0] });
      return;
    }

    setLoading(true);
    setFormError("");

    try {
      await requestPasswordReset(result.data.email);

      if (step === "reset") {
        Alert.alert("Code sent", "Check your email for a new code.");
      }
      setStep("reset");
    } catch (error) {
      setFormError(getMessage(error));
    } finally {
      setLoading(false);
    }
  }

  async function submitNewPassword() {
    const result = resetPasswordSchema.safeParse(values);

    if (!result.success) {
      const fieldErrors = z.flattenError(result.error).fieldErrors;

      setErrors({
        code: fieldErrors.code?.[0],
        password: fieldErrors.password?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0],
      });
      return;
    }

    setLoading(true);
    setFormError("");

    try {
      const { code, password } = result.data;
      await resetPassword(values.email.trim(), code, password);

      Alert.alert("Password updated", "Log in with your new password.");
      router.replace("/login");
    } catch (error) {
      if (error instanceof InvalidResetCodeError) {
        setErrors({ code: error.message });
      } else {
        setFormError(getMessage(error));
      }
    } finally {
      setLoading(false);
    }
  }

  const submit = step === "email" ? sendCode : submitNewPassword;

  return { step, values, setValue, errors, formError, loading, submit, sendCode };
}
