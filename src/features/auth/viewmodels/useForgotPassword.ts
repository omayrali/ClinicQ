import {
  requestPasswordReset,
  resetPassword,
} from "@/data/repositories/user.repo";
import { forgotPasswordSchema } from "@/features/auth/schemas/forgotPasswordSchema";
import { resetPasswordSchema } from "@/features/auth/schemas/resetPasswordSchema";
import { getErrorMessage, InvalidResetCodeError } from "@/utils/errors";
import { useRouter } from "expo-router";
import { useState } from "react";
import { toast } from "sonner-native";
import { z } from "zod";

type Step = "email" | "code" | "password";
type Field = "email" | "code" | "password" | "confirmPassword";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const emptyValues: Values = {
  email: "",
  code: "",
  password: "",
  confirmPassword: "",
};

export function useForgotPassword() {
  const router = useRouter();

  const [step, setStep] = useState<Step>("email");
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  function setValue(field: Field, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function sendCode() {
    const result = forgotPasswordSchema.safeParse({ email: values.email });

    if (!result.success) {
      const fieldErrors = z.flattenError(result.error).fieldErrors;
      setErrors({ email: fieldErrors.email?.[0] });
      return;
    }

    setLoading(true);

    try {
      await requestPasswordReset(result.data.email);
      toast.success("We sent a code to your email");
      setStep("code");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  function continueWithCode() {
    const result = resetPasswordSchema.shape.code.safeParse(values.code);

    if (!result.success) {
      setErrors({ code: result.error.issues[0].message });
      return;
    }

    setStep("password");
  }

  async function submitNewPassword() {
    const result = resetPasswordSchema.safeParse(values);

    if (!result.success) {
      const fieldErrors = z.flattenError(result.error).fieldErrors;

      setErrors({
        password: fieldErrors.password?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0],
      });
      return;
    }

    setLoading(true);

    try {
      const { code, password } = result.data;
      await resetPassword(values.email.trim(), code, password);

      toast.success("Password updated. Log in with your new password.");
      router.replace("/login");
    } catch (error) {
      if (error instanceof InvalidResetCodeError) {
        setValues((current) => ({ ...current, code: "" }));
        setErrors({ code: error.message });
        setStep("code");
      } else {
        toast.error(getErrorMessage(error));
      }
    } finally {
      setLoading(false);
    }
  }

  function changeEmail() {
    setErrors({});
    setStep("email");
  }

  const submitByStep = {
    email: sendCode,
    code: continueWithCode,
    password: submitNewPassword,
  };

  return {
    step,
    values,
    setValue,
    errors,
    loading,
    submit: submitByStep[step],
    sendCode,
    changeEmail,
  };
}
