import { useSession } from "@/context/SessionContext";
import {
  cancelAppointment,
  getAppointmentById,
} from "@/data/repositories/appointment.repo";
import { createNotification } from "@/data/repositories/notification.repo";
import { cancelReminder, showNow } from "@/services/localNotification.service";
import { getErrorMessage } from "@/utils/errors";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert } from "react-native";
import { getAppointmentView, type AppointmentView } from "./appointmentView";
import { useAddToCalendar } from "./useAddToCalendar";

export function useAppointmentDetails() {
  const router = useRouter();
  const { user } = useSession();
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();
  const calendar = useAddToCalendar();

  const [appointment, setAppointment] = useState<AppointmentView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      getAppointmentById(appointmentId)
        .then(getAppointmentView)
        .then((data) => {
          setAppointment(data);
          setError("");
        })
        .catch((e) => setError(getErrorMessage(e)))
        .finally(() => setIsLoading(false));
    }, [appointmentId, reloadCount]),
  );

  function reload() {
    setIsLoading(true);
    setReloadCount((count) => count + 1);
  }

  function openDoctorProfile() {
    if (appointment) router.push(`/doctors/${appointment.doctorId}`);
  }

  function cancel() {
    Alert.alert(
      "Cancel appointment",
      "Are you sure you want to cancel this appointment?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          style: "destructive",
          onPress: confirmCancel,
        },
      ],
    );
  }

  async function confirmCancel() {
    if (!appointment || !user) return;

    try {
      await cancelAppointment(appointment.id);
    } catch (e) {
      Alert.alert("Could not cancel", getErrorMessage(e));
      return;
    }

    const title = "Appointment cancelled";
    const message = `Your appointment with ${appointment.doctorName} on ${new Date(appointment.date).toLocaleDateString()} at ${appointment.startTime} has been cancelled.`;

    createNotification({
      userId: user.id,
      appointmentId: appointment.id,
      type: "cancellation",
      title,
      message,
    }).catch((e) => console.warn("Cancel notification failed", e));

    cancelReminder(appointment.id)
      .then(() => showNow(title, message))
      .catch((e) => console.warn("Device notification failed", e));

    reload();
  }

  function reschedule() {
    if (!appointment) return;

    router.push({
      pathname: "/doctors/[doctorId]/book",
      params: { doctorId: appointment.doctorId, appointmentId: appointment.id },
    });
  }

  function addToCalendar() {
    if (!appointment) return;

    calendar.addToCalendar({
      title: `Appointment with ${appointment.doctorName}`,
      description: `${appointment.specialty} appointment at ${appointment.clinicName}`,
      location: appointment.clinicAddress,
      date: appointment.date,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
    });
  }

  return {
    appointment,
    isLoading,
    error,
    reload,
    openDoctorProfile,
    cancel,
    reschedule,
    addToCalendar,
    calendarAdding: calendar.adding,
    calendarAdded: calendar.added,
  };
}
