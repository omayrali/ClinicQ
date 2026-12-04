import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { AppointmentView } from "@/features/appointments/viewmodels/appointmentView";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

type NextAppointmentHeroProps = {
  appointment?: AppointmentView;
  onPress: () => void;
};

export function NextAppointmentHero({
  appointment,
  onPress,
}: NextAppointmentHeroProps) {
  if (!appointment) {
    return (
      <View className="gap-md rounded-md bg-primary p-lg">
        <View className="gap-xs">
          <Text className="font-inter-bold text-xl text-white">
            No upcoming appointments
          </Text>
          <Text className="text-md text-white/80">
            Find a doctor and book your next visit
          </Text>
        </View>

        <Button className="h-11 bg-surface" onPress={onPress}>
          <Text className="font-inter-semibold text-md text-primary">
            Find a doctor
          </Text>
        </Button>
      </View>
    );
  }

  const date = new Date(appointment.date).toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <Pressable
      onPress={onPress}
      className="gap-md rounded-md bg-primary p-lg active:opacity-90"
    >
      <View className="gap-xs">
        <Text className="text-sm text-white/80">Upcoming appointment</Text>
        <Text className="font-inter-bold text-xl text-white">
          {appointment.doctorName}
        </Text>
        <Text className="text-md text-white/80">{appointment.specialty}</Text>
      </View>

      <View className="flex-row gap-lg rounded-sm bg-white/15 p-md">
        <View className="flex-row items-center gap-sm">
          <Ionicons name="calendar-outline" size={18} color="white" />
          <Text className="font-inter-medium text-md text-white">{date}</Text>
        </View>
        <View className="flex-row items-center gap-sm">
          <Ionicons name="time-outline" size={18} color="white" />
          <Text className="font-inter-medium text-md text-white">
            {appointment.startTime}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center gap-sm">
        <Ionicons name="location-outline" size={16} color="white" />
        <Text numberOfLines={1} className="flex-1 text-md text-white/80">
          {appointment.clinicName}
        </Text>
        <Ionicons name="chevron-forward" size={18} color="white" />
      </View>
    </Pressable>
  );
}
