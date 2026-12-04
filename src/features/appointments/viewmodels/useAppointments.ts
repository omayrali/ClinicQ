import { useSession } from "@/context/SessionContext";
import { getAppointmentsByPatient } from "@/data/repositories/appointment.repo";
import type { AppointmentStatus } from "@/models/appointment.model";
import { getErrorMessage } from "@/utils/errors";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { getAppointmentView, type AppointmentView } from "./appointmentView";

async function getAppointmentViews(
  patientId: string,
): Promise<AppointmentView[]> {
  const appointments = await getAppointmentsByPatient(patientId);
  return Promise.all(appointments.map(getAppointmentView));
}

export function useAppointments() {
  const router = useRouter();
  const { user } = useSession();

  const [appointments, setAppointments] = useState<AppointmentView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<AppointmentStatus | "all">("all");

  const load = useCallback(() => {
    if (!user) return;

    getAppointmentViews(user.id)
      .then((data) => {
        setAppointments(data);
        setError("");
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setIsLoading(false));
  }, [user]);

  useFocusEffect(load);

  function reload() {
    setIsLoading(true);
    load();
  }

  function openAppointment(id: string) {
    router.push(`/appointments/${id}`);
  }

  function findDoctor() {
    router.push("/search");
  }

  const statusOrder = { upcoming: 0, completed: 1, cancelled: 2 };
  const visibleAppointments = appointments
    .filter((a) => filter === "all" || a.status === filter)
    .sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  return {
    appointments: visibleAppointments,
    filter,
    setFilter,
    isLoading,
    error,
    reload,
    openAppointment,
    findDoctor,
  };
}
