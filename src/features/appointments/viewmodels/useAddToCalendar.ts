import { useSession } from "@/context/SessionContext";
import {
  insertCalendarEvent,
  type CalendarEvent,
} from "@/data/repositories/googleCalendar.repo";
import { loginWithGoogle } from "@/data/repositories/user.repo";
import { CalendarTokenMissingError, getErrorMessage } from "@/utils/errors";
import { useState } from "react";
import { Alert } from "react-native";

export function useAddToCalendar() {
  const { signIn } = useSession();
  const [adding, setAdding] = useState(false);

  async function addToCalendar(event: CalendarEvent) {
    if (adding) return;

    setAdding(true);

    try {
      try {
        await insertCalendarEvent(event);
      } catch (e) {
        if (!(e instanceof CalendarTokenMissingError)) throw e;

        const user = await loginWithGoogle();
        if (!user) return;

        signIn(user);
        await insertCalendarEvent(event);
      }

      Alert.alert(
        "Added to calendar",
        "The appointment was added to your Google Calendar.",
      );
    } catch (e) {
      Alert.alert("Could not add to calendar", getErrorMessage(e));
    } finally {
      setAdding(false);
    }
  }

  return { addToCalendar, adding };
}
