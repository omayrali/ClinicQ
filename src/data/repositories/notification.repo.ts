import { NOTIFICATION_ERRORS } from "@/constants/error.constants";
import { notifications } from "@/data/mock/notifications.mock";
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
  const notification = notifications.find((n) => n.id === id);
  if (!notification) throw new Error("Notification not found");
  notification.isRead = true;
}

export async function createNotification(
  data: Omit<Notification, "id" | "isRead" | "createdAt">,
): Promise<Notification> {
  const notification: Notification = {
    ...data,
    id: `n${Date.now()}`,
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  notifications.push(notification);
  return { ...notification };
}
