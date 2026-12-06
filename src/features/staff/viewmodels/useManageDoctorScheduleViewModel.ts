
import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import type { Doctor } from '@/models/doctor.model';
import type {
  DoctorSchedule,
  WorkingDay,
} from '@/models/schedule.model';
import type { Slot } from '@/models/slot.model';

import { getDoctorById } from '@/data/repositories/doctor.repo';
import {
  getSchedule,
  updateSchedule,
} from '@/data/repositories/schedule.repo';
import {
  addSlot as addSlotRepo,
  addSlots,
  getSlots,
  removeAvailableSlots,
  removeSlot as removeSlotRepo,
} from '@/data/repositories/slot.repo';

import {
  SCHEDULE_SUCCESS,
  SCHEDULE_VALIDATION,
  STAFF_ERRORS,
} from '@/constants/error.constants';
import { getErrorMessage } from '@/utils/errors';
import { generateSlots as generateSlotsFromSchedule } from './generateSlots';

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function getNextDays(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return {
      date: `${year}-${month}-${day}`,
      dayName: DAY_NAMES[date.getDay()],
      dayNumber: date.getDate(),
      dayOfWeek: date.getDay(),
    };
  });
}

export function useManageDoctorScheduleViewModel(doctorId: string) {
  const days = useMemo(() => getNextDays(14), []);

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [schedule, setSchedule] = useState<DoctorSchedule | null>(null);
  const [draft, setDraft] = useState<DoctorSchedule | null>(null);

  const [selectedDate, setSelectedDate] = useState(
    () => days[0]?.date ?? '',
  );
  const [slots, setSlots] = useState<Slot[]>([]);

  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('09:30');

  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [savingSlot, setSavingSlot] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const selectedDay = days.find(
    (day) => day.date === selectedDate,
  );

  const selectedWorkingDay = draft?.workingDays.find(
    (day) => day.dayOfWeek === selectedDay?.dayOfWeek,
  );

  const hasScheduleChanges =
    schedule !== null &&
    draft !== null &&
    JSON.stringify(schedule) !== JSON.stringify(draft);

  const loadSchedule = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [doctorResult, scheduleResult] = await Promise.all([
        getDoctorById(doctorId),
        getSchedule(doctorId),
      ]);

      setDoctor(doctorResult);
      setSchedule(scheduleResult);
      setDraft({
        ...scheduleResult,
        workingDays: scheduleResult.workingDays.map((day) => ({
          ...day,
        })),
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  const loadSlots = useCallback(async () => {
    if (!selectedDate) {
      setSlots([]);
      return;
    }

    try {
      setSlotsLoading(true);
      setError(null);

      const result = await getSlots(doctorId, selectedDate);
      setSlots(result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSlotsLoading(false);
    }
  }, [doctorId, selectedDate]);

  useFocusEffect(
    useCallback(() => {
      void loadSchedule();
    }, [loadSchedule]),
  );

  useFocusEffect(
    useCallback(() => {
      void loadSlots();
    }, [loadSlots]),
  );

  const selectDate = (date: string) => {
    setSelectedDate(date);
    setFormError(null);
    setError(null);
    setSuccessMessage(null);
  };

  const updateSlotDuration = (minutes: number) => {
    if (!draft || !Number.isFinite(minutes) || minutes <= 0) {
      setFormError(SCHEDULE_VALIDATION.SLOT_DURATION_REQUIRED);
      return;
    }

    setDraft({ ...draft, slotMinutes: minutes });
    setFormError(null);
    setSuccessMessage(null);
  };

  const updateWorkingDay = (
    dayOfWeek: number,
    changes: Partial<Omit<WorkingDay, 'dayOfWeek'>>,
  ) => {
    if (!draft) return;

    const exists = draft.workingDays.some(
      (day) => day.dayOfWeek === dayOfWeek,
    );

    const workingDays = exists
      ? draft.workingDays.map((day) =>
          day.dayOfWeek === dayOfWeek
            ? { ...day, ...changes }
            : day,
        )
      : [
          ...draft.workingDays,
          {
            dayOfWeek,
            startTime: changes.startTime ?? '09:00',
            endTime: changes.endTime ?? '17:00',
          },
        ];

    setDraft({ ...draft, workingDays });
    setFormError(null);
    setSuccessMessage(null);
  };

  const toggleWorkingDay = (dayOfWeek: number) => {
    if (!draft) return;

    const isWorking = draft.workingDays.some(
      (day) => day.dayOfWeek === dayOfWeek,
    );

    const workingDays = isWorking
      ? draft.workingDays.filter(
          (day) => day.dayOfWeek !== dayOfWeek,
        )
      : [
          ...draft.workingDays,
          {
            dayOfWeek,
            startTime: '09:00',
            endTime: '17:00',
          },
        ];

    setDraft({ ...draft, workingDays });
    setFormError(null);
    setSuccessMessage(null);
  };

  const saveSchedule = async () => {
    if (!draft) {
      setError(STAFF_ERRORS.LOAD_SCHEDULE_FAILED);
      return;
    }

    if (
      !Number.isInteger(draft.slotMinutes) ||
      draft.slotMinutes <= 0
    ) {
      setFormError(SCHEDULE_VALIDATION.SLOT_DURATION_INVALID);
      return;
    }

    const invalidDay = draft.workingDays.some(
      (day) =>
        !day.startTime ||
        !day.endTime ||
        day.startTime >= day.endTime,
    );

    if (invalidDay) {
      setFormError(SCHEDULE_VALIDATION.INVALID_WORKING_HOURS);
      return;
    }

    try {
      setSavingSchedule(true);
      setError(null);
      setFormError(null);
      setSuccessMessage(null);

      const updatedSchedule = {
        ...draft,
        doctorId,
        workingDays: draft.workingDays.map((day) => ({ ...day })),
      };

      await updateSchedule(updatedSchedule);

      setSchedule(updatedSchedule);
      setDraft({
        ...updatedSchedule,
        workingDays: updatedSchedule.workingDays.map((day) => ({
          ...day,
        })),
      });

      setSuccessMessage(SCHEDULE_SUCCESS.UPDATE);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingSchedule(false);
    }
  };

  const resetSchedule = () => {
    if (!schedule) return;

    setDraft({
      ...schedule,
      workingDays: schedule.workingDays.map((day) => ({ ...day })),
    });

    setFormError(null);
    setError(null);
    setSuccessMessage(null);
  };

  const addSlot = async () => {
    if (!draft || !selectedDate || !selectedDay) {
      setFormError(SCHEDULE_VALIDATION.SELECT_DATE);
      return;
    }

    if (!selectedWorkingDay) {
      setFormError(SCHEDULE_VALIDATION.NOT_WORKING_DAY);
      return;
    }

    if (
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime) ||
      startTime >= endTime
    ) {
      setFormError(SCHEDULE_VALIDATION.INVALID_SLOT_TIME);
      return;
    }

    const toMinutes = (time: string) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const start = toMinutes(startTime);
    const end = toMinutes(endTime);
    const workingStart = toMinutes(selectedWorkingDay.startTime);
    const workingEnd = toMinutes(selectedWorkingDay.endTime);

    if (start < workingStart || end > workingEnd) {
      setFormError(SCHEDULE_VALIDATION.OUTSIDE_WORKING_HOURS);
      return;
    }

    if (end - start !== draft.slotMinutes) {
      setFormError(
        SCHEDULE_VALIDATION.SLOT_DURATION_MISMATCH(draft.slotMinutes),
      );
      return;
    }

    const overlaps = slots.some((slot) => {
      const existingStart = toMinutes(slot.startTime);
      const existingEnd = toMinutes(slot.endTime);

      return start < existingEnd && end > existingStart;
    });

    if (overlaps) {
      setFormError(SCHEDULE_VALIDATION.SLOT_OVERLAP);
      return;
    }

    try {
      setSavingSlot(true);
      setFormError(null);
      setError(null);
      setSuccessMessage(null);

      await addSlotRepo({
        doctorId,
        date: selectedDate,
        startTime,
        endTime,
      });

      await loadSlots();

      setSuccessMessage(SCHEDULE_SUCCESS.ADD_SLOT);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSavingSlot(false);
    }
  };

  const generateSlots = async () => {
    if (!schedule) return;

    if (hasScheduleChanges) {
      setFormError(SCHEDULE_VALIDATION.SAVE_BEFORE_GENERATING);
      return;
    }

    try {
      setGenerating(true);
      setError(null);
      setFormError(null);
      setSuccessMessage(null);

      await removeAvailableSlots(
        doctorId,
        days[0].date,
        days[days.length - 1].date,
      );
      const created = await addSlots(generateSlotsFromSchedule(schedule, days));
      await loadSlots();

      setSuccessMessage(SCHEDULE_SUCCESS.GENERATE_SLOTS(created));
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const removeSlot = async (slotId: string) => {
    try {
      setSavingSlot(true);
      setError(null);
      setFormError(null);
      setSuccessMessage(null);

      await removeSlotRepo(slotId);
      await loadSlots();

      setSuccessMessage(SCHEDULE_SUCCESS.REMOVE_SLOT);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSavingSlot(false);
    }
  };

  return {
    doctor,
    schedule,
    draft,
    days,
    selectedDate,
    selectedDay,
    selectedWorkingDay,
    slots,
    startTime,
    endTime,
    loading,
    slotsLoading,
    savingSchedule,
    savingSlot,
    generating,
    error,
    formError,
    successMessage,
    hasScheduleChanges,
    setStartTime,
    setEndTime,
    selectDate,
    updateSlotDuration,
    updateWorkingDay,
    toggleWorkingDay,
    saveSchedule,
    resetSchedule,
    addSlot,
    generateSlots,
    removeSlot,
    reloadSchedule: loadSchedule,
    reloadSlots: loadSlots,
  };
}
