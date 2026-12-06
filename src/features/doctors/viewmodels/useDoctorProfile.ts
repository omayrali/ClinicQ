import { GENERIC_ERRORS } from "@/constants/error.constants";
import { getClinicById } from "@/data/repositories/clinic.repo";
import { getDoctorById } from "@/data/repositories/doctor.repo";
import type { Clinic } from "@/models/clinic.model";
import type { Doctor } from "@/models/doctor.model";
import { useEffect, useState } from "react";
import { Alert, Linking } from "react-native";

export function useDoctorProfile(doctorId: string) {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadDoctor() {
      try {
        const doctorData = await getDoctorById(doctorId);
        setDoctor(doctorData);
        setClinic(await getClinicById(doctorData.clinicId));
      } catch {
        setError(true);
      }
    }

    loadDoctor();
  }, [doctorId]);

  function openDirections() {
    if (
      !clinic ||
      clinic.latitude === undefined ||
      clinic.longitude === undefined
    ) {
      return;
    }

    const url = `https://www.google.com/maps/dir/?api=1&destination=${clinic.latitude},${clinic.longitude}`;

    Linking.openURL(url).catch(() =>
      Alert.alert("Could not open maps", GENERIC_ERRORS.SOMETHING_WENT_WRONG),
    );
  }

  return { doctor, clinic, error, openDirections };
}
