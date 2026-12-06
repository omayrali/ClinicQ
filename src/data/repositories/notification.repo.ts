import { NOTIFICATION_ERRORS } from "@/constants/error.constants";
import { supabase } from "@/data/supabase";
import type { Notification, NotificationType } from "@/models/notification.model";
import { RepositoryError } from "@/utils/errors";

type NotificationRow = {
  id: string;
  user_id: string;
  appointment_id: string | null;
  type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

function toNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    userId: row.user_id,
    appointmentId: row.appointment_id ?? undefined,
    type: row.type,
    title: row.title,
    message: row.message,
    isRead: row.is_read,
    createdAt: row.created_at,
  };
}

export async function getNotifications(
  userId: string,
): Promise<Notification[]> {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new RepositoryError(NOTIFICATION_ERRORS.LOAD_FAILED);
  }

  return data.map(toNotification);
}

export async function markAsRead(id: string): Promise<void> {
  const { data, error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .select();

  if (error || data.length === 0) {
    throw new RepositoryError(NOTIFICATION_ERRORS.UPDATE_FAILED);
  }
}

export async function markAllAsRead(userId: string): Promise<void> {
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", userId)
    .eq("is_read", false);

  if (error) {
    throw new RepositoryError(NOTIFICATION_ERRORS.UPDATE_FAILED);
  }
}

export async function createNotification(
  notification: Omit<Notification, "id" | "isRead" | "createdAt">,
): Promise<Notification> {
  const { data, error } = await supabase
    .from("notifications")
    .insert({
      user_id: notification.userId,
      appointment_id: notification.appointmentId ?? null,
      type: notification.type,
      title: notification.title,
      message: notification.message,
    })
    .select()
    .single();

  if (error) {
    throw new RepositoryError(NOTIFICATION_ERRORS.CREATE_FAILED);
  }

  return toNotification(data);
}

export async function notifyAppointmentPatient(
  appointmentId: string,
  type: NotificationType,
  title: string,
  message: string,
): Promise<void> {
  const { error } = await supabase.rpc("notify_appointment_patient", {
    p_appointment_id: appointmentId,
    p_type: type,
    p_title: title,
    p_message: message,
  });

  if (error) {
    throw new RepositoryError(NOTIFICATION_ERRORS.CREATE_FAILED);
  }
}
