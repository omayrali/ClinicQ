import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { StaffAppointment } from "@/data/repositories/appointment.repo";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, View } from "react-native";

type AppointmentCardProps = {
  appointment: StaffAppointment;
  updating: boolean;
  onComplete: () => void;
  onCancel: () => void;
};

const statusColors = {
  upcoming: colors.primary,
  completed: colors.success,
  cancelled: colors.danger,
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function AppointmentCard({
  appointment,
  updating,
  onComplete,
  onCancel,
}: AppointmentCardProps) {
  const color = statusColors[appointment.status];
  const hasName = appointment.patientName !== "Unknown patient";

  return (
    <View className="gap-md rounded-xl border border-border bg-surface p-md">
      <View className="flex-row items-center gap-md">
        {hasName ? (
          <>
            <View className="h-11 w-11 items-center justify-center rounded-full bg-accent">
              <Text className="font-inter-bold text-lg text-primary">
                {appointment.patientName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text numberOfLines={1} className="flex-1 font-inter-semibold text-lg">
              {appointment.patientName}
            </Text>
          </>
        ) : (
          <View className="flex-1" />
        )}
        <View className="rounded-pill px-3 py-1" style={{ backgroundColor: `${color}18` }}>
          <Text className="text-sm font-inter-semibold capitalize" style={{ color }}>
            {appointment.status}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-lg">
        <View className="flex-row items-center gap-xs">
          <Ionicons name="calendar-outline" size={16} color={colors.muted} />
          <Text className="text-md text-subtext">{formatDate(appointment.date)}</Text>
        </View>
        <View className="flex-row items-center gap-xs">
          <Ionicons name="time-outline" size={16} color={colors.muted} />
          <Text className="text-md text-subtext">
            {appointment.startTime} – {appointment.endTime}
          </Text>
        </View>
      </View>

      {appointment.patientPhone !== "" && (
        <View className="flex-row items-center gap-xs">
          <Ionicons name="call-outline" size={16} color={colors.muted} />
          <Text className="text-md text-subtext">{appointment.patientPhone}</Text>
        </View>
      )}

      {appointment.status === "upcoming" && (
        <View className="flex-row gap-sm">
          <Button className="h-11 flex-1" disabled={updating} onPress={onComplete}>
            {updating ? (
              <ActivityIndicator size="small" color={colors.surface} />
            ) : (
              <Text>Complete</Text>
            )}
          </Button>
          <Button
            variant="outline"
            className="h-11 flex-1"
            disabled={updating}
            onPress={onCancel}
          >
            <Text className="text-danger">Cancel</Text>
          </Button>
        </View>
      )}
    </View>
  );
}
