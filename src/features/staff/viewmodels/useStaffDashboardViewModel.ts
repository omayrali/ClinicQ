
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';

import { useSession } from '@/context/SessionContext';
import { getDoctorByClinicId } from '@/data/repositories/doctor.repo';
import { getClinicById } from '@/data/repositories/clinic.repo';
import { getAllAppointments } from '@/data/repositories/appointment.repo';

import type { Clinic } from '@/models/clinic.model';
import type { Doctor } from '@/models/doctor.model';

import { getErrorMessage } from '@/utils/errors';

type DashboardStats = {
  doctorsManaged: number;
  completedAppointments: number;
  upcomingAppointments: number;
};

const initialStats: DashboardStats = {
  doctorsManaged: 0,
  completedAppointments: 0,
  upcomingAppointments: 0,
};

export function useStaffDashboardViewModel() {
  const router = useRouter();
  const clinicId = useSession().user?.clinicId;

  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const appointmentsPromise = getAllAppointments();

      let currentDoctor: Doctor | null = null;
      let currentClinic: Clinic | null = null;

      if (clinicId) {
        [currentDoctor, currentClinic] = await Promise.all([
          getDoctorByClinicId(clinicId),
          getClinicById(clinicId),
        ]);
      }

      const appointments = await appointmentsPromise;

      setDoctor(currentDoctor);
      setClinic(currentClinic);

      setStats({
        doctorsManaged: currentDoctor ? 1 : 0,
        completedAppointments: appointments.filter(
          (appointment) => appointment.status === 'completed',
        ).length,
        upcomingAppointments: appointments.filter(
          (appointment) => appointment.status === 'upcoming',
        ).length,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [clinicId]);

  function openDoctorProfile() {
    router.navigate('/doctor-profile');
  }

  useFocusEffect(
    useCallback(() => {
      void loadDashboard();
    }, [loadDashboard]),
  );

  return {
    stats,
    doctor,
    clinic,
    openDoctorProfile,
    loading,
    error,
    reload: loadDashboard,
  };
}
