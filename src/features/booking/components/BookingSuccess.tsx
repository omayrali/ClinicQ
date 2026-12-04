import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { DetailRow } from "@/features/appointments/components/DetailRow";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { View } from "react-native";

type BookingSuccessProps = {
  title?: string;
  doctorName: string;
  date: string;
  time: string;
  clinic: string;
  onViewAppointment?: () => void;
  onAddToCalendar?: () => void;
  calendarAdding?: boolean;
  calendarAdded?: boolean;
};

export function BookingSuccess({
  title = "Appointment booked",
  doctorName,
  date,
  time,
  clinic,
  onViewAppointment,
  onAddToCalendar,
  calendarAdding,
  calendarAdded,
}: BookingSuccessProps) {
  return (
    <View className="flex-1 justify-center gap-lg py-lg">
      <View className="items-center gap-sm">
        <View className="h-24 w-24 items-center justify-center rounded-pill bg-success/10">
          <Ionicons name="checkmark-circle" size={64} color={colors.success} />
        </View>
        <Text className="font-inter-semibold text-xl">{title}</Text>
        <Text className="text-md text-subtext">with {doctorName}</Text>
      </View>

      <View className="gap-md rounded-md border border-border bg-surface p-md">
        <DetailRow icon="calendar-outline" label="Date" value={date} />
        <DetailRow icon="time-outline" label="Time" value={time} />
        <DetailRow icon="location-outline" label="Clinic" value={clinic} />
      </View>

      <View className="gap-md">
        <Button size="lg" className="h-12" onPress={onViewAppointment}>
          <Text className="font-inter-semibold text-lg">View Appointment</Text>
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="h-12 border-primary"
          disabled={calendarAdding || calendarAdded}
          onPress={onAddToCalendar}
        >
          <Text className="font-inter-medium text-lg text-primary">
            {calendarAdding
              ? "Adding..."
              : calendarAdded
                ? "Added to Calendar"
                : "Add to Google Calendar"}
          </Text>
        </Button>
      </View>
    </View>
  );
}
