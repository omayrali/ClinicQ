import { Button } from "@/components/ui/button";
import { Header } from "@/components/ui/Header";
import { Screen } from "@/components/ui/Screen";
import { ScreenState } from "@/components/ui/ScreenState";
import { Text } from "@/components/ui/text";
import { ClinicMap } from "@/features/doctors/components/ClinicMap";
import { DoctorPhoto } from "@/features/doctors/components/DoctorPhoto";
import { DoctorStat } from "@/features/doctors/components/DoctorStat";
import { useDoctorProfile } from "@/features/doctors/viewmodels/useDoctorProfile";
import { colors } from "@/theme/tokens";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { View } from "react-native";

export function DoctorProfileScreen({ doctorId }: { doctorId: string }) {
  const router = useRouter();

  const { doctor, clinic, error, openDirections } =
    useDoctorProfile(doctorId);

  const header = <Header title="Doctor Profile" showBack />;

  if (!doctor || !clinic) {
    return (
      <Screen header={header}>
        {error ? (
          <ScreenState
            type="error"
            title="Something went wrong"
            message="Could not load this doctor"
          />
        ) : (
          <ScreenState type="loading" message="Loading..." />
        )}
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      header={header}
      footer={
        <Button
          size="lg"
          className="h-12"
          onPress={() => router.push(`/doctors/${doctor.id}/book`)}
        >
          <Text className="font-inter-semibold text-lg">Book Appointment</Text>
        </Button>
      }
    >
      <View className="gap-lg pt-md">
        <View className="flex-row items-center gap-md rounded-md border border-border bg-surface p-md">
          <DoctorPhoto doctor={doctor} className="h-24 w-24 rounded-sm" />

          <View className="flex-1 items-start gap-sm">
            <Text className="font-inter-bold text-xl">{doctor.name}</Text>
            <View className="rounded-pill bg-accent px-md py-xs">
              <Text className="font-inter-medium text-sm text-primary">
                {doctor.specialty}
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-row gap-md">
          <DoctorStat
            icon="ribbon-outline"
            label="Experience"
            value={`${doctor.yearsOfExperience} yrs`}
          />
          <DoctorStat
            icon="star-outline"
            label="Rating"
            value={doctor.rating ? `${doctor.rating}` : "New"}
          />
          <DoctorStat
            icon="cash-outline"
            label="Fee"
            value={`${doctor.consultationFee} EGP`}
          />
        </View>

        <View className="gap-sm">
          <Text className="font-inter-semibold text-lg">About</Text>
          <Text className="text-md leading-6 text-subtext">{doctor.bio}</Text>
        </View>

        <View className="gap-sm">
          <Text className="font-inter-semibold text-lg">Clinic</Text>

          <View className="flex-row items-center gap-md rounded-sm border border-border bg-surface p-md">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-accent">
              <Ionicons name="location" size={20} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="font-inter-semibold text-md">{clinic.name}</Text>
              <Text className="text-sm text-muted">{clinic.address}</Text>
            </View>
          </View>

          {clinic.latitude !== undefined && clinic.longitude !== undefined && (
            <ClinicMap
              clinicName={clinic.name}
              latitude={clinic.latitude}
              longitude={clinic.longitude}
              onGetDirections={openDirections}
            />
          )}
        </View>
      </View>
    </Screen>
  );
}
