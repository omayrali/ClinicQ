import { useSession } from "@/context/SessionContext";
import { createNotification } from "@/data/repositories/notification.repo";
import { loginWithGoogle, register } from "@/data/repositories/user.repo";
import { registerSchema } from "@/features/auth/schemas/registerSchema";
import { EmailTakenError, getErrorMessage } from "@/utils/errors";
import { useRouter } from "expo-router";
import { useState } from "react";
import { toast } from "sonner-native";
import { z } from "zod";

type Field = "name" | "email" | "phone" | "password" | "confirmPassword";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const emptyValues: Values = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

export function useRegister() {
  const router = useRouter();
  const { signIn } = useSession();

  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  function setValue(field: Field, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit() {
    const result = registerSchema.safeParse(values);

    if (!result.success) {
      const fieldErrors = z.flattenError(result.error).fieldErrors;

      setErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        phone: fieldErrors.phone?.[0],
        password: fieldErrors.password?.[0],
        confirmPassword: fieldErrors.confirmPassword?.[0],
      });
      return;
    }

    setLoading(true);

    try {
      const { name, email, phone, password } = result.data;
      const user = await register(name, email, phone, password);
      signIn(user);
      createNotification({
        userId: user.id,
        type: "general",
        title: "Welcome to ClinicQ",
        message: "Browse doctors and book your first appointment.",
      }).catch((notificationError) =>
        console.warn("Welcome notification failed", notificationError),
      );
      router.replace("/");
    } catch (error) {
      if (error instanceof EmailTakenError) {
        setErrors({ email: error.message });
      } else {
        toast.error(getErrorMessage(error));
      }
      setLoading(false);
    }
  }

  async function submitGoogle() {
    setLoading(true);

    try {
      const user = await loginWithGoogle();

      if (!user) {
        setLoading(false);
        return;
      }

      signIn(user);
      router.replace("/");
    } catch (error) {
      toast.error(getErrorMessage(error));
      setLoading(false);
    }
  }

  return { values, setValue, errors, loading, submit, submitGoogle };
}
