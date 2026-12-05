
import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';

import type { AppointmentStatus } from '@/models/appointment.model';
import {
  getStaffAppointments,
  completeAppointment,
  cancelAppointment,
  type StaffAppointment,
} from '@/data/repositories/appointment.repo';
import { createNotification } from '@/data/repositories/notification.repo';
import {
  APPOINTMENT_ERRORS,
  NOTIFICATION_ERRORS,
} from '@/constants/error.constants';
import { getErrorMessage } from '@/utils/errors';

export type StatusFilter = 'all' | AppointmentStatus;

export const allowedTransitions: Record<
  AppointmentStatus,
  AppointmentStatus[]
> = {
  upcoming: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export function usePatientAppointments() {
  const [items, setItems] = useState<StaffAppointment[]>([]);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notificationWarning, setNotificationWarning] =
    useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const appointments = await getStaffAppointments();
      setItems(appointments);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    return items.filter(
      (appointment) =>
        (filter === 'all' || appointment.status === filter) &&
        (!q || appointment.patientName.toLowerCase().includes(q)),
    );
  }, [items, filter, query]);

  const changeStatus = async (
    id: string,
    status: AppointmentStatus,
  ) => {
    const appointment = items.find((item) => item.id === id);

    if (!appointment) {
      setError(APPOINTMENT_ERRORS.NOT_FOUND);
      return;
    }

    if (!allowedTransitions[appointment.status].includes(status)) {
      setError(
        `Cannot change an appointment from ${appointment.status} to ${status}.`,
      );
      return;
    }

    try {
      setUpdatingId(id);
      setError(null);
      setNotificationWarning(null);

      
      if (status === 'completed') {
        await completeAppointment(id);
      } else if (status === 'cancelled') {
        await cancelAppointment(id);
      } else {
        return;
      }

   
      try {
        await createNotification({
          userId: appointment.patientId,
          appointmentId: appointment.id,
          type: status === 'cancelled' ? 'cancellation' : 'general',
          title:
            status === 'cancelled'
              ? 'Appointment cancelled'
              : 'Appointment completed',
          message:
            status === 'cancelled'
              ? 'Your appointment has been cancelled by the clinic.'
              : 'Your appointment has been marked as completed.',
        });
      } catch {
        setNotificationWarning(NOTIFICATION_ERRORS.CREATE_FAILED);
      }

    
      try {
        const appointments = await getStaffAppointments();
        setItems(appointments);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    } catch (err) {
      
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmChangeStatus = (
    id: string,
    status: AppointmentStatus,
  ) => {
    const action = status === 'completed' ? 'complete' : 'cancel';

    Alert.alert(
      `${status === 'completed' ? 'Complete' : 'Cancel'} appointment`,
      `Are you sure you want to ${action} this appointment?`,
      [
        { text: 'Back', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'destructive',
          onPress: () => void changeStatus(id, status),
        },
      ],
    );
  };

  return {
    visible,
    filter,
    setFilter,
    query,
    setQuery,
    loading,
    error,
    notificationWarning,
    reload: load,
    updatingId,
    changeStatus: confirmChangeStatus,
  };
}
