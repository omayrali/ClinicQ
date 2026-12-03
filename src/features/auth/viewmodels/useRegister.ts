import { GENERIC_ERRORS } from "@/constants/error.constants";
import { useSession } from "@/context/SessionContext";
import { createNotification } from "@/data/repositories/notification.repo";
import { register } from "@/data/repositories/user.repo";
import { registerSchema } from "@/features/auth/schemas/registerSchema";
import { EmailTakenError } from "@/utils/errors";
import { useRouter } from "expo-router";
import { useState } from "react";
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
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  function setValue(field: Field, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError("");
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
    setFormError("");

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
        setFormError(
          error instanceof Error
            ? error.message
            : GENERIC_ERRORS.SOMETHING_WENT_WRONG,
        );
      }
      setLoading(false);
    }
  }

  return { values, setValue, errors, formError, loading, submit };
}
