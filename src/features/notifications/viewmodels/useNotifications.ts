import { useSession } from "@/context/SessionContext";
import {
  getNotifications,
  markAllAsRead as markAllNotificationsAsRead,
  markAsRead as markNotificationAsRead,
} from "@/data/repositories/notification.repo";
import type { Notification } from "@/models/notification.model";
import { getErrorMessage } from "@/utils/errors";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert } from "react-native";

export function useNotifications() {
  const { user } = useSession();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    if (!user) return;

    getNotifications(user.id)
      .then((data) => {
        setNotifications(data);
        setError("");
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setIsLoading(false));
  }, [user]);

  useFocusEffect(load);

  function reload() {
    setIsLoading(true);
    load();
  }

  async function markAsRead(id: string) {
    try {
      await markNotificationAsRead(id);
      setNotifications((current) =>
        current.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
    } catch {}
  }

  async function markAllAsRead() {
    if (!user) return;

    try {
      await markAllNotificationsAsRead(user.id);
      setNotifications((current) =>
        current.map((n) => ({ ...n, isRead: true })),
      );
    } catch (e) {
      Alert.alert("Could not update", getErrorMessage(e));
    }
  }

  const hasUnread = notifications.some((n) => !n.isRead);

  return {
    notifications,
    isLoading,
    error,
    reload,
    markAsRead,
    hasUnread,
    markAllAsRead,
  };
}
