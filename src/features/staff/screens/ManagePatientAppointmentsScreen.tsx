import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, View } from "react-native";

import { Header } from "@/components/ui/Header";
import { Input } from "@/components/ui/Input";
import { Screen } from "@/components/ui/Screen";
import { ScreenState } from "@/components/ui/ScreenState";
import { Text } from "@/components/ui/text";
import { AppointmentCard } from "@/features/staff/components/AppointmentCard";
import { Notice } from "@/features/staff/components/Notice";
import { StaffMenu } from "@/features/staff/components/StaffMenu";
import { colors } from "@/theme/tokens";

import {
  usePatientAppointments,
  type StatusFilter,
} from "../viewmodels/usePatientAppointments";

const filters: StatusFilter[] = ["all", "upcoming", "completed", "cancelled"];

export default function PatientAppointmentsScreen() {
  const {
    visible,
    filter,
    setFilter,
    query,
    setQuery,
    loading,
    error,
    notificationWarning,
    reload,
    updatingId,
    changeStatus,
  } = usePatientAppointments();

  return (
    <Screen
      scroll
      header={<Header title="Appointments" showBack={false} right={<StaffMenu />} />}
    >
      <View className="gap-md pt-md">
        <View className="justify-center">
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder="Search by patient name"
            autoCapitalize="none"
            className="h-12 rounded-md pl-11"
          />
          <View className="absolute left-md">
            <Ionicons name="search-outline" size={20} color={colors.muted} />
          </View>
        </View>

        <View className="flex-row gap-sm">
          {filters.map((item) => {
            const selected = filter === item;

            return (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                className={`rounded-pill border px-md py-sm ${
                  selected ? "border-primary bg-primary" : "border-border bg-surface"
                }`}
              >
                <Text
                  className={`text-md font-inter-medium capitalize ${
                    selected ? "text-primary-foreground" : "text-foreground"
                  }`}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {notificationWarning && <Notice type="error" message={notificationWarning} />}
      </View>

      {loading ? (
        <View className="min-h-64">
          <ScreenState type="loading" message="Loading appointments..." />
        </View>
      ) : error ? (
        <View className="min-h-64">
          <ScreenState
            type="error"
            title="Unable to load appointments"
            message={error}
            actionLabel="Try again"
            onAction={reload}
          />
        </View>
      ) : visible.length === 0 ? (
        <View className="min-h-64">
          <ScreenState
            type="empty"
            title="No appointments found"
            message="Try changing the status filter or search."
            icon="calendar-outline"
            actionLabel="Refresh"
            onAction={reload}
          />
        </View>
      ) : (
        <View className="gap-md pt-md">
          <Text className="text-sm text-muted">
            {visible.length} appointment{visible.length === 1 ? "" : "s"}
          </Text>
          {visible.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              updating={updatingId === appointment.id}
              onComplete={() => changeStatus(appointment.id, "completed")}
              onCancel={() => changeStatus(appointment.id, "cancelled")}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
