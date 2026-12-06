import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/Screen";
import { ScreenState } from "@/components/ui/ScreenState";
import { Text } from "@/components/ui/text";
import { DoctorCard } from "@/features/doctors/components/DoctorCard";
import { NearbyClinicCard } from "@/features/doctors/components/NearbyClinicCard";
import { NextAppointmentHero } from "@/features/doctors/components/NextAppointmentHero";
import { SpecialtyTile } from "@/features/doctors/components/SpecialtyTile";
import { useHome } from "@/features/doctors/viewmodels/useHome";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function HomeScreen() {
  const router = useRouter();
  const {
    userName,
    loading,
    error,
    categories,
    topDoctors,
    nextAppointment,
    unreadCount,
    nearbyDoctors,
    locationAllowed,
    findingNearby,
    showNearby,
    enableLocation,
  } = useHome();

  const firstName = userName.split(" ")[0];

  if (loading) {
    return (
      <Screen edges={["top"]}>
        <ScreenState type="loading" message="Loading..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen edges={["top"]}>
        <ScreenState
          type="error"
          title="Something went wrong"
          message="Could not load the home screen"
        />
      </Screen>
    );
  }

  return (
    <Screen scroll edges={["top"]}>
      <View className="gap-lg pt-md">
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => router.navigate("/profile")}
            className="flex-row items-center gap-md"
          >
            <View className="h-12 w-12 items-center justify-center rounded-full bg-primary">
              <Text className="font-inter-semibold text-lg text-white">
                {userName.charAt(0)}
              </Text>
            </View>
            <View>
              <Text className="text-sm text-muted">{getGreeting()}</Text>
              <Text className="font-inter-bold text-xl">{firstName}</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push("/notifications")}
            accessibilityLabel="Notifications"
            className="h-11 w-11 items-center justify-center rounded-full border border-border bg-surface"
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={colors.text}
            />
            {unreadCount > 0 && (
              <View className="absolute -right-1 -top-1 h-4 min-w-4 items-center justify-center rounded-full bg-danger px-xs">
                <Text className="text-[10px] text-white">{unreadCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push("/search")}
          className="h-12 flex-row items-center gap-sm rounded-md border border-border bg-surface px-md"
        >
          <Ionicons name="search-outline" size={20} color={colors.muted} />
          <Text className="flex-1 text-md text-muted">
            Search doctors or specialties
          </Text>
          <Ionicons name="options-outline" size={20} color={colors.muted} />
        </Pressable>

        <View className="gap-sm">
          <View className="flex-row items-center justify-between">
            <Text className="font-inter-semibold text-lg">
              Next appointment
            </Text>
            <Pressable onPress={() => router.push("/appointments")}>
              <Text className="text-md text-primary">All appointments</Text>
            </Pressable>
          </View>

          <NextAppointmentHero
            appointment={nextAppointment}
            onPress={() =>
              nextAppointment
                ? router.push(`/appointments/${nextAppointment.id}`)
                : router.push("/search")
            }
          />
        </View>

        <View className="gap-sm">
          <Text className="font-inter-semibold text-lg">Specialties</Text>

          <View className="-mx-md">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}
            >
              {categories.map((specialty) => (
                <SpecialtyTile
                  key={specialty}
                  specialty={specialty}
                  onPress={() => router.push(`/search?specialty=${specialty}`)}
                />
              ))}
            </ScrollView>
          </View>
        </View>

        {showNearby && (
          <View className="gap-sm">
            <Text className="font-inter-semibold text-lg">Clinics near you</Text>

            {!locationAllowed && (
              <View className="gap-md rounded-sm border border-border bg-surface p-md">
                <Text className="text-md text-muted">
                  Allow location access to see the clinics closest to you.
                </Text>
                <Button disabled={findingNearby} onPress={enableLocation}>
                  {findingNearby ? (
                    <ActivityIndicator color={colors.surface} />
                  ) : (
                    <Text>Show clinics near me</Text>
                  )}
                </Button>
              </View>
            )}

            {locationAllowed && nearbyDoctors.length > 0 && (
              <View className="-mx-md">
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}
                >
                  {nearbyDoctors.map(({ doctor, clinicName, distanceKm }) => (
                    <NearbyClinicCard
                      key={doctor.id}
                      doctor={doctor}
                      clinicName={clinicName}
                      distanceKm={distanceKm}
                      onPress={() => router.push(`/doctors/${doctor.id}`)}
                    />
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        )}

        <View className="gap-sm">
          <View className="flex-row items-center justify-between">
            <Text className="font-inter-semibold text-lg">Top doctors</Text>
            <Pressable onPress={() => router.push("/search")}>
              <Text className="text-md text-primary">See all</Text>
            </Pressable>
          </View>

          <View className="-mx-md">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}
            >
              {topDoctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  onPress={() => router.push(`/doctors/${doctor.id}`)}
                />
              ))}
            </ScrollView>
          </View>
        </View>
      </View>
    </Screen>
  );
}
