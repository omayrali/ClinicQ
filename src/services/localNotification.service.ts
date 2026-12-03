import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const REMINDER_LEAD_MINUTES = 60;

export function configureLocalNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Default",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const current = await Notifications.getPermissionsAsync();

  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

function getReminderId(appointmentId: string): string {
  return `reminder-${appointmentId}`;
}

export async function showNow(title: string, message: string): Promise<void> {
  if (!(await requestNotificationPermission())) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: { title, body: message },
    trigger: null,
  });
}

export async function cancelReminder(appointmentId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(
    getReminderId(appointmentId),
  );
}

export async function scheduleReminder(
  appointmentId: string,
  date: string,
  startTime: string,
  doctorName: string,
): Promise<void> {
  const slotStart = new Date(`${date}T${startTime}:00`);
  const reminderTime = new Date(
    slotStart.getTime() - REMINDER_LEAD_MINUTES * 60 * 1000,
  );

  if (reminderTime <= new Date()) {
    return;
  }

  if (!(await requestNotificationPermission())) {
    return;
  }

  await cancelReminder(appointmentId);

  await Notifications.scheduleNotificationAsync({
    identifier: getReminderId(appointmentId),
    content: {
      title: "Appointment reminder",
      body: `Your appointment with ${doctorName} is at ${startTime}.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderTime,
    },
  });
}
