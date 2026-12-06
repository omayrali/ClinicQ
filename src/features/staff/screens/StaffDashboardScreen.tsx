import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { Screen } from "@/components/ui/Screen";
import { ScreenState } from "@/components/ui/ScreenState";
import { Text } from "@/components/ui/text";
import { DoctorPhoto } from "@/features/doctors/components/DoctorPhoto";
import { QuickAction } from "@/features/staff/components/QuickAction";
import { StaffMenu } from "@/features/staff/components/StaffMenu";
import { StatTile } from "@/features/staff/components/StatTile";
import { useStaffDashboardViewModel } from "@/features/staff/viewmodels/useStaffDashboardViewModel";
import { colors } from "@/theme/tokens";

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function StaffDashboardScreen() {
  const {
    userName,
    stats,
    doctor,
    clinic,
    openDoctorProfile,
    openAppointments,
    openSchedule,
    loading,
    error,
    reload,
  } = useStaffDashboardViewModel();

  return (
    <Screen scroll edges={["top"]}>
      <View className="gap-lg pt-md">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-md">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-primary">
              <Text className="font-inter-semibold text-lg text-white">
                {userName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text className="text-sm text-muted">{getGreeting()}</Text>
              <Text className="font-inter-bold text-xl">{userName.split(" ")[0]}</Text>
            </View>
          </View>
          <StaffMenu />
        </View>

        {loading ? (
          <View className="min-h-64">
            <ScreenState type="loading" message="Loading dashboard..." />
          </View>
        ) : error ? (
          <View className="min-h-64">
            <ScreenState
              type="error"
              title="Dashboard unavailable"
              message={error}
              actionLabel="Try Again"
              onAction={() => void reload()}
            />
          </View>
        ) : (
          <>
            {doctor && (
              <View className="gap-md rounded-md bg-primary p-lg">
                <Text className="text-sm text-white/80">Your doctor</Text>

                <View className="flex-row items-center gap-md">
                  <DoctorPhoto doctor={doctor} className="h-16 w-16 rounded-full" />
                  <View className="flex-1 gap-xs">
                    <Text className="font-inter-bold text-xl text-white">{doctor.name}</Text>
                    <Text className="text-md text-white/80">{doctor.specialty}</Text>
                  </View>
                </View>

                <View className="flex-row rounded-sm bg-white/15 py-md">
                  <View className="flex-1 items-center">
                    <Text className="font-inter-semibold text-md text-white">
                      {doctor.rating ?? "-"}
                    </Text>
                    <Text className="text-sm text-white/80">Rating</Text>
                  </View>
                  <View className="flex-1 items-center">
                    <Text className="font-inter-semibold text-md text-white">
                      {doctor.yearsOfExperience} yrs
                    </Text>
                    <Text className="text-sm text-white/80">Experience</Text>
                  </View>
                  <View className="flex-1 items-center">
                    <Text className="font-inter-semibold text-md text-white">
                      {doctor.consultationFee} EGP
                    </Text>
                    <Text className="text-sm text-white/80">Fee</Text>
                  </View>
                </View>

                {clinic && (
                  <View className="flex-row items-center gap-sm">
                    <Ionicons name="location-outline" size={16} color="white" />
                    <Text numberOfLines={1} className="flex-1 text-md text-white/80">
                      {clinic.name}
                    </Text>
                  </View>
                )}
              </View>
            )}

            <View className="gap-sm">
              <Text className="font-inter-semibold text-lg">Appointments</Text>
              <View className="flex-row gap-md">
                <StatTile
                  label="Upcoming"
                  value={stats.upcomingAppointments}
                  icon="calendar-outline"
                  color={colors.primary}
                />
                <StatTile
                  label="Completed"
                  value={stats.completedAppointments}
                  icon="checkmark-circle-outline"
                  color={colors.success}
                />
              </View>
            </View>

            <View className="gap-sm">
              <Text className="font-inter-semibold text-lg">Quick actions</Text>
              <View className="flex-row gap-md">
                <QuickAction icon="people-outline" label="Appointments" onPress={openAppointments} />
                <QuickAction
                  icon="time-outline"
                  label="Schedule"
                  onPress={openSchedule}
                  disabled={!doctor}
                />
                <QuickAction icon="create-outline" label="Profile" onPress={openDoctorProfile} />
              </View>
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}
