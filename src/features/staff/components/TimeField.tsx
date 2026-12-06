import { Text } from "@/components/ui/text";
import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Platform, Pressable, View } from "react-native";

type TimeFieldProps = {
  value: string;
  onChange: (time: string) => void;
  label: string;
};

function toDate(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours || 0, minutes || 0, 0, 0);
  return date;
}

function toTime(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function TimeField({ value, onChange, label }: TimeFieldProps) {
  function handleChange(event: DateTimePickerEvent, date?: Date) {
    if (event.type === "set" && date) {
      onChange(toTime(date));
    }
  }

  if (Platform.OS === "ios") {
    return (
      <View className="h-11 flex-1 items-center justify-center rounded-md border border-border bg-background">
        <DateTimePicker
          value={toDate(value)}
          mode="time"
          display="compact"
          minuteInterval={5}
          accessibilityLabel={label}
          onChange={handleChange}
        />
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() =>
        DateTimePickerAndroid.open({
          value: toDate(value),
          mode: "time",
          is24Hour: true,
          minuteInterval: 5,
          onChange: handleChange,
        })
      }
      className="h-11 flex-1 items-center justify-center rounded-md border border-border bg-background active:opacity-70"
    >
      <Text className="font-inter-medium text-lg">{value}</Text>
    </Pressable>
  );
}
