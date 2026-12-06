import { LOCATION_ERRORS } from "@/constants/error.constants";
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
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Linking } from "react-native";
import { toast } from "sonner-native";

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
  const [findingNearby, setFindingNearby] = useState(false);

  const loadNearby = useCallback(async (): Promise<boolean> => {
    try {
      const permission = await getLocationPermission();

      if (!permission.granted) {
        setLocationAllowed(false);
        setNearbyDoctors([]);
        return false;
      }

      const coordinates = await getCurrentCoordinates();

      if (!coordinates) {
        setLocationAllowed(false);
        return false;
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
      setLocationAllowed(true);
      return true;
    } catch (e) {
      console.warn("nearby clinics failed:", e);
      setLocationAllowed(false);
      return false;
    }
  }, []);

  async function enableLocation() {
    try {
      const { canAskAgain } = await getLocationPermission();

      if (!canAskAgain) {
        Linking.openSettings();
        return;
      }

      setFindingNearby(true);

      if ((await requestLocationPermission()) && !(await loadNearby())) {
        toast.error(LOCATION_ERRORS.UNAVAILABLE);
      }
    } catch {
      setLocationAllowed(false);
    } finally {
      setFindingNearby(false);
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
    findingNearby,
    showNearby: !locationAllowed || nearbyDoctors.length > 0,
    enableLocation,
  };
}
