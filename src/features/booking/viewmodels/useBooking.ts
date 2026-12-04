import { useSession } from "@/context/SessionContext";
import {
  bookAppointment,
  getAppointmentById,
  rescheduleAppointment,
} from "@/data/repositories/appointment.repo";
import { createNotification } from "@/data/repositories/notification.repo";
import { getSlotsByDoctor } from "@/data/repositories/slot.repo";
import { useAddToCalendar } from "@/features/appointments/viewmodels/useAddToCalendar";
import { useDoctorProfile } from "@/features/doctors/viewmodels/useDoctorProfile";
import type { Appointment } from "@/models/appointment.model";
import type { Slot } from "@/models/slot.model";
import { SLOT_ERRORS } from "@/constants/error.constants";
import {
  cancelReminder,
  scheduleReminder,
  showNow,
} from "@/services/localNotification.service";
import { getErrorMessage } from "@/utils/errors";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

export function getAvailableDates(slots: Slot[], today: string) {
  const dates = slots
    .filter((slot) => slot.status === "available" && slot.date >= today)
    .map((slot) => slot.date)
    .filter((date, index, all) => all.indexOf(date) === index);

  return dates.sort();
}

export function groupSlotsByPartOfDay(slots: Slot[]) {
  const sorted = [...slots].sort((a, b) => a.startTime.localeCompare(b.startTime));

  const groups = [
    { title: "Morning", slots: sorted.filter((s) => Number(s.startTime.slice(0, 2)) < 12) },
    {
      title: "Afternoon",
      slots: sorted.filter((s) => {
        const hour = Number(s.startTime.slice(0, 2));
        return hour >= 12 && hour < 18;
      }),
    },
    { title: "Evening", slots: sorted.filter((s) => Number(s.startTime.slice(0, 2)) >= 18) },
  ];

  return groups.filter((group) => group.slots.length > 0);
}

export function useBooking(doctorId: string, appointmentId?: string) {
  const { user } = useSession();
  const { doctor, clinic, error } = useDoctorProfile(doctorId);
  const calendar = useAddToCalendar();

  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);

  const [chosenDate, setChosenDate] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [slotError, setSlotError] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [booked, setBooked] = useState<{
    appointment: Appointment;
    slot: Slot;
  } | null>(null);

  useEffect(() => {
    async function loadSlots() {
      setSlots(await getSlotsByDoctor(doctorId));
      setSlotsLoading(false);
    }

    loadSlots();
  }, [doctorId, reloadCount]);

  const today = new Date().toISOString().slice(0, 10);
  const dates = getAvailableDates(slots, today);
  const selectedDate = dates.includes(chosenDate) ? chosenDate : dates[0];
  const slotsOfDay = slots.filter((slot) => slot.date === selectedDate);
  const slotGroups = groupSlotsByPartOfDay(slotsOfDay);
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId);

  function selectDate(date: string) {
    setChosenDate(date);
    setSelectedSlotId("");
    setSlotError("");
    setBookingError("");
  }

  function selectSlot(slotId: string) {
    setSelectedSlotId(slotId);
    setSlotError("");
    setBookingError("");
  }

  function confirm() {
    if (!selectedSlot) {
      setSlotError(SLOT_ERRORS.NOT_SELECTED);
      return;
    }

    Alert.alert(
      "Confirm appointment",
      "Are you sure you want to confirm this appointment?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          style: "destructive",
          onPress: confirmBooking,
        },
      ],
    );
  }

  async function confirmBooking() {
    if (!user || !doctor || !selectedSlot) return;

    setSubmitting(true);
    setBookingError("");

    try {
      if (appointmentId) {
        await rescheduleAppointment(appointmentId, selectedSlot.id);
        const title = "Appointment rescheduled";
        const message =
          "Your appointment with " +
          doctor.name +
          " has been moved to " +
          new Date(selectedSlot.date).toLocaleDateString() +
          " at " +
          selectedSlot.startTime +
          ".";

        createNotification({
          userId: user.id,
          appointmentId,
          type: "reschedule",
          title,
          message,
        }).catch((notificationError) =>
          console.warn("Reschedule notification failed", notificationError),
        );

        showNow(title, message)
          .then(() => cancelReminder(appointmentId))
          .then(() =>
            scheduleReminder(
              appointmentId,
              selectedSlot.date,
              selectedSlot.startTime,
              doctor.name,
            ),
          )
          .catch((deviceError) =>
            console.warn("Device notification failed", deviceError),
          );

        const appointment = await getAppointmentById(appointmentId);
        setBooked({ appointment, slot: selectedSlot });
        setSubmitting(false);
        return;
      }

      const appointment = await bookAppointment(selectedSlot.id);

      const title = "Appointment confirmed";
      const message =
        "Your appointment with " +
        doctor.name +
        " on " +
        new Date(selectedSlot.date).toLocaleDateString() +
        " at " +
        selectedSlot.startTime +
        " is confirmed.";

      createNotification({
        userId: user.id,
        appointmentId: appointment.id,
        type: "confirmation",
        title,
        message,
      }).catch((notificationError) =>
        console.warn("Booking notification failed", notificationError),
      );

      showNow(title, message)
        .then(() =>
          scheduleReminder(
            appointment.id,
            selectedSlot.date,
            selectedSlot.startTime,
            doctor.name,
          ),
        )
        .catch((deviceError) =>
          console.warn("Device notification failed", deviceError),
        );

      setBooked({ appointment, slot: selectedSlot });
    } catch (e) {
      setBookingError(getErrorMessage(e));
      setSelectedSlotId("");
      setReloadCount(reloadCount + 1);
    }

    setSubmitting(false);
  }

  function addToCalendar() {
    if (!booked || !doctor || !clinic) return;

    calendar.addToCalendar({
      title: `Appointment with ${doctor.name}`,
      description: `${doctor.specialty} appointment at ${clinic.name}`,
      location: clinic.address,
      date: booked.slot.date,
      startTime: booked.slot.startTime,
      endTime: booked.slot.endTime,
    });
  }

  return {
    doctor,
    clinic,
    error,
    loading: slotsLoading,
    dates,
    selectedDate,
    selectDate,
    slotGroups,
    selectedSlot,
    selectSlot,
    confirm,
    submitting,
    slotError,
    bookingError,
    booked,
    addToCalendar,
    calendarAdding: calendar.adding,
    calendarAdded: calendar.added,
  };
}
