import { useLocalSearchParams, router } from "expo-router";
import { ActivityIndicator, Alert, Pressable, ScrollView, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { DayPill } from "@/components/ui/DayPill";
import { Header } from "@/components/ui/Header";
import { Input } from "@/components/ui/Input";
import { Screen } from "@/components/ui/Screen";
import { ScreenState } from "@/components/ui/ScreenState";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { DoctorPhoto } from "@/features/doctors/components/DoctorPhoto";
import { Notice } from "@/features/staff/components/Notice";
import { useManageDoctorScheduleViewModel } from "@/features/staff/viewmodels/useManageDoctorScheduleViewModel";
import { colors } from "@/theme/tokens";

const WEEK = [
  { value: 0, short: "Sun", full: "Sunday" },
  { value: 1, short: "Mon", full: "Monday" },
  { value: 2, short: "Tue", full: "Tuesday" },
  { value: 3, short: "Wed", full: "Wednesday" },
  { value: 4, short: "Thu", full: "Thursday" },
  { value: 5, short: "Fri", full: "Friday" },
  { value: 6, short: "Sat", full: "Saturday" },
];

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <View className="gap-md rounded-xl border border-border bg-surface p-md">
      <View className="gap-xs">
        <Text className="font-inter-semibold text-lg">{title}</Text>
        {hint ? <Text className="text-sm text-muted">{hint}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function StepButton({
  icon,
  label,
  onPress,
}: {
  icon: "add" | "remove";
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-11 w-11 items-center justify-center rounded-md border border-border bg-background active:opacity-70"
    >
      <Ionicons name={icon} size={20} color={colors.text} />
    </Pressable>
  );
}

export default function ManageDoctorScheduleScreen() {
  const params = useLocalSearchParams<{ doctorId?: string | string[] }>();
  const doctorId = Array.isArray(params.doctorId) ? params.doctorId[0] : params.doctorId;

  if (!doctorId) {
    return (
      <Screen header={<Header title="Manage Schedule" showBack />}>
        <ScreenState
          type="error"
          title="Doctor not found"
          message="Open this screen from the doctor's profile."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return <ScheduleContent doctorId={doctorId} />;
}

function ScheduleContent({ doctorId }: { doctorId: string }) {
  const vm = useManageDoctorScheduleViewModel(doctorId);
  const header = <Header title="Manage Schedule" showBack />;

  if (vm.loading) {
    return (
      <Screen header={header}>
        <ScreenState type="loading" message="Loading schedule..." />
      </Screen>
    );
  }

  if (vm.error && !vm.doctor) {
    return (
      <Screen header={header}>
        <ScreenState
          type="error"
          title="Unable to load schedule"
          message={vm.error}
          actionLabel="Try again"
          onAction={vm.reloadSchedule}
        />
      </Screen>
    );
  }

  if (!vm.doctor || !vm.draft) {
    return (
      <Screen header={header}>
        <ScreenState
          type="empty"
          title="Schedule unavailable"
          message="No schedule is available for this doctor."
          actionLabel="Reload"
          onAction={vm.reloadSchedule}
        />
      </Screen>
    );
  }

  const draft = vm.draft;
  const workingDays = draft.workingDays;
  const message = vm.error ?? vm.formError ?? vm.successMessage;
  const isError = Boolean(vm.error || vm.formError);

  const footer = (
    <View className="flex-row gap-sm">
      <Button
        variant="outline"
        className="h-12 flex-1"
        onPress={vm.resetSchedule}
        disabled={vm.savingSchedule || !vm.hasScheduleChanges}
      >
        <Text>Discard</Text>
      </Button>
      <Button
        className="h-12 flex-[2]"
        onPress={vm.saveSchedule}
        disabled={vm.savingSchedule || !vm.hasScheduleChanges}
      >
        {vm.savingSchedule ? (
          <ActivityIndicator size="small" color={colors.surface} />
        ) : (
          <Text className="font-inter-semibold">Save schedule</Text>
        )}
      </Button>
    </View>
  );

  return (
    <Screen scroll header={header} footer={footer}>
      <View className="gap-lg pt-md">
        <View className="flex-row items-center gap-md">
          <DoctorPhoto doctor={vm.doctor} className="h-12 w-12 rounded-full" />
          <View className="flex-1">
            <Text className="font-inter-semibold text-lg">{vm.doctor.name}</Text>
            <Text className="text-md text-muted">{vm.doctor.specialty}</Text>
          </View>
        </View>

        {message && <Notice type={isError ? "error" : "success"} message={message} />}

        <Section title="Weekly schedule" hint="Set the working days, hours and appointment length.">
          <View className="gap-xs">
            <Text className="text-md font-inter-medium text-subtext">Appointment length</Text>
            <View className="flex-row items-center gap-md">
              <StepButton
                icon="remove"
                label="Decrease appointment duration"
                onPress={() => vm.updateSlotDuration(Math.max(5, draft.slotMinutes - 5))}
              />
              <View className="h-11 flex-1 items-center justify-center rounded-md border border-border">
                <Text className="font-inter-semibold text-lg">{draft.slotMinutes} min</Text>
              </View>
              <StepButton
                icon="add"
                label="Increase appointment duration"
                onPress={() => vm.updateSlotDuration(draft.slotMinutes + 5)}
              />
            </View>
          </View>

          <View className="gap-xs">
            <Text className="text-md font-inter-medium text-subtext">Working days</Text>
            <View className="flex-row justify-between">
              {WEEK.map((day) => {
                const active = workingDays.some((item) => item.dayOfWeek === day.value);

                return (
                  <Pressable
                    key={day.value}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: active }}
                    onPress={() => vm.toggleWorkingDay(day.value)}
                    className={`h-11 w-11 items-center justify-center rounded-full border ${
                      active ? "border-primary bg-primary" : "border-border bg-background"
                    }`}
                  >
                    <Text
                      className={`text-sm font-inter-medium ${
                        active ? "text-primary-foreground" : "text-foreground"
                      }`}
                    >
                      {day.short}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {WEEK.filter((day) => workingDays.some((item) => item.dayOfWeek === day.value)).map(
            (day) => {
              const workingDay = workingDays.find((item) => item.dayOfWeek === day.value);

              if (!workingDay) return null;

              return (
                <View key={day.value} className="flex-row items-center gap-sm">
                  <Text className="w-24 font-inter-medium">{day.full}</Text>
                  <Input
                    value={workingDay.startTime}
                    onChangeText={(value) => vm.updateWorkingDay(day.value, { startTime: value })}
                    placeholder="09:00"
                    accessibilityLabel={`${day.full} start time`}
                    maxLength={5}
                    className="h-11 flex-1 text-center"
                  />
                  <Text className="text-muted">to</Text>
                  <Input
                    value={workingDay.endTime}
                    onChangeText={(value) => vm.updateWorkingDay(day.value, { endTime: value })}
                    placeholder="17:00"
                    accessibilityLabel={`${day.full} end time`}
                    maxLength={5}
                    className="h-11 flex-1 text-center"
                  />
                </View>
              );
            },
          )}

          {workingDays.length > 0 && (
            <Text className="text-sm text-muted">Use 24-hour time, for example 09:00 or 17:30.</Text>
          )}
        </Section>

        <Section
          title="Generate slots"
          hint="Replaces the free slots for the next 14 days with ones from the saved schedule. Booked slots are not changed."
        >
          <Button
            variant="outline"
            className="h-12"
            onPress={vm.generateSlots}
            disabled={vm.generating || vm.savingSchedule}
          >
            {vm.generating ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <Ionicons name="sparkles-outline" size={18} color={colors.primary} />
                <Text className="text-primary">Generate slots</Text>
              </>
            )}
          </Button>
        </Section>

        <Section title="Appointment slots">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-sm">
              {vm.days.map((day) => (
                <DayPill
                  key={day.date}
                  dayName={day.dayName.slice(0, 3)}
                  dayNumber={String(day.dayNumber)}
                  selected={vm.selectedDate === day.date}
                  onPress={() => vm.selectDate(day.date)}
                />
              ))}
            </View>
          </ScrollView>

          {vm.selectedDay && (
            <Text className="font-inter-medium text-subtext">
              {vm.selectedDay.dayName}, {vm.selectedDate}
            </Text>
          )}

          {vm.slotsLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : vm.slots.length === 0 ? (
            <Text className="py-md text-center text-muted">No slots for this date.</Text>
          ) : (
            <View className="gap-sm">
              {vm.slots.map((slot) => {
                const booked = slot.status === "booked";
                const color =
                  slot.status === "available"
                    ? colors.success
                    : booked
                      ? colors.primary
                      : colors.muted;

                return (
                  <View
                    key={slot.id}
                    className="flex-row items-center gap-md rounded-md border border-border p-sm"
                  >
                    <View className="h-10 w-10 items-center justify-center rounded-md bg-accent">
                      <Ionicons name="time-outline" size={20} color={colors.primaryDark} />
                    </View>
                    <Text className="flex-1 font-inter-semibold">
                      {slot.startTime} – {slot.endTime}
                    </Text>
                    <View className="rounded-pill px-3 py-1" style={{ backgroundColor: `${color}18` }}>
                      <Text className="text-sm font-inter-semibold capitalize" style={{ color }}>
                        {slot.status}
                      </Text>
                    </View>
                    {!booked && (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Remove slot ${slot.startTime}`}
                        disabled={vm.savingSlot}
                        hitSlop={8}
                        onPress={() =>
                          Alert.alert(
                            "Remove appointment slot",
                            `Remove the ${slot.startTime}–${slot.endTime} slot?`,
                            [
                              { text: "Cancel", style: "cancel" },
                              {
                                text: "Remove",
                                style: "destructive",
                                onPress: () => void vm.removeSlot(slot.id),
                              },
                            ],
                          )
                        }
                      >
                        <Ionicons name="trash-outline" size={20} color={colors.danger} />
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </Section>

        <Section title="Add a slot" hint="Adds one extra slot to the selected date.">
          <View className="flex-row items-center gap-sm">
            <Input
              value={vm.startTime}
              onChangeText={vm.setStartTime}
              placeholder="09:00"
              accessibilityLabel="New slot start time"
              maxLength={5}
              className="h-12 flex-1 text-center"
            />
            <Text className="text-muted">to</Text>
            <Input
              value={vm.endTime}
              onChangeText={vm.setEndTime}
              placeholder="09:30"
              accessibilityLabel="New slot end time"
              maxLength={5}
              className="h-12 flex-1 text-center"
            />
          </View>
          <Button
            className="h-12"
            onPress={vm.addSlot}
            disabled={vm.savingSlot || !vm.selectedDate}
          >
            {vm.savingSlot ? (
              <ActivityIndicator size="small" color={colors.surface} />
            ) : (
              <Text className="font-inter-semibold">Add slot</Text>
            )}
          </Button>
        </Section>
      </View>
    </Screen>
  );
}
