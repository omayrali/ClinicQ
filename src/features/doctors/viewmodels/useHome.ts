import { useSession } from "@/context/SessionContext";
import { getNearbyClinics } from "@/data/repositories/clinic.repo";
import {
  getDoctorByClinicId,
  getDoctors,
} from "@/data/repositories/doctor.repo";
import { getNotifications } from "@/data/repositories/notification.repo";
import { getAppointmentsByPatient } from "@/data/repositories/appointment.repo";
import {
  getAppointmentView,
  type AppointmentView,
} from "@/features/appointments/viewmodels/appointmentView";
import type { Doctor } from "@/models/doctor.model";
import type { Notification } from "@/models/notification.model";
import {
  getCurrentCoordinates,
  getLocationPermission,
  requestLocationPermission,
} from "@/services/location.service";
import { getErrorMessage } from "@/utils/errors";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Linking } from "react-native";

const NEARBY_LIMIT = 4;

export type NearbyDoctor = {
  doctor: Doctor;
  clinicName: string;
  distanceKm: number;
};

export function useHome() {
  const { user } = useSession();
  const userId = user?.id ?? "";

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<AppointmentView[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [nearbyDoctors, setNearbyDoctors] = useState<NearbyDoctor[]>([]);
  const [locationAllowed, setLocationAllowed] = useState(true);
  const [nearbyError, setNearbyError] = useState("");

  const loadNearby = useCallback(async () => {
    setNearbyError("");

    try {
      const permission = await getLocationPermission();
      setLocationAllowed(permission.granted);

      if (!permission.granted) {
        setNearbyDoctors([]);
        return;
      }

      const coordinates = await getCurrentCoordinates();

      if (!coordinates) {
        return;
      }

      const clinics = (
        await getNearbyClinics(coordinates.latitude, coordinates.longitude)
      ).slice(0, NEARBY_LIMIT);
      const clinicDoctors = await Promise.all(
        clinics.map((clinic) => getDoctorByClinicId(clinic.id)),
      );

      setNearbyDoctors(
        clinics.map((clinic, index) => ({
          doctor: clinicDoctors[index],
          clinicName: clinic.name,
          distanceKm: clinic.distanceKm,
        })),
      );
    } catch (e) {
      setNearbyError(getErrorMessage(e));
    }
  }, []);

  async function enableLocation() {
    try {
      const { canAskAgain } = await getLocationPermission();

      if (!canAskAgain) {
        Linking.openSettings();
        return;
      }

      if (await requestLocationPermission()) {
        await loadNearby();
      }
    } catch (e) {
      setNearbyError(getErrorMessage(e));
    }
  }

  // Runs every time the Home tab comes back into view, so a new booking shows up
  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        try {
          setDoctors(await getDoctors());
          const patientAppointments = await getAppointmentsByPatient(userId);
          setAppointments(await Promise.all(patientAppointments.map(getAppointmentView)));
          setNotifications(await getNotifications(userId));
        } catch {
          setError(true);
        }
        setLoading(false);
        loadNearby();
      }

      loadData();
    }, [userId, loadNearby]),
  );

  const categories = doctors
    .map((doctor) => doctor.specialty)
    .filter((specialty, index, all) => all.indexOf(specialty) === index);

  const topDoctors = [...doctors]
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 5);

  const nextAppointment = appointments.find((a) => a.status === "upcoming");
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return {
    userName: user?.name ?? "",
    loading,
    error,
    categories,
    topDoctors,
    nextAppointment,
    unreadCount,
    nearbyDoctors,
    locationAllowed,
    nearbyError,
    showNearby: !locationAllowed || nearbyError !== "" || nearbyDoctors.length > 0,
    enableLocation,
  };
}
