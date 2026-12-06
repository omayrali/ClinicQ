import { useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";

import { Header } from "@/components/ui/Header";
import { Input } from "@/components/ui/Input";
import { Screen } from "@/components/ui/Screen";
import { ScreenState } from "@/components/ui/ScreenState";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { ActionRow } from "@/features/staff/components/ActionRow";
import { DoctorPhotoPicker } from "@/features/staff/components/DoctorPhotoPicker";
import { Notice } from "@/features/staff/components/Notice";
import { StaffMenu } from "@/features/staff/components/StaffMenu";
import { colors } from "@/theme/tokens";

import { useManageDoctorProfileViewModel } from "../viewmodels/useDoctorProfile";

type FieldProps = {
  label: string;
  children: React.ReactNode;
};

function Field({ label, children }: FieldProps) {
  return (
    <View className="flex-1 gap-xs">
      <Text className="text-md font-inter-medium text-subtext">{label}</Text>
      {children}
    </View>
  );
}

function SectionTitle({
  icon,
  title,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
}) {
  return (
    <View className="flex-row items-center gap-sm">
      <View className="h-9 w-9 items-center justify-center rounded-md bg-accent">
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <Text className="font-inter-semibold text-lg">{title}</Text>
    </View>
  );
}

export default function ManageDoctorProfileScreen() {
  const {
    selectedDoctor,
    draft,
    loading,
    saving,
    uploadingPhoto,
    error,
    successMessage,
    hasChanges,
    updateDraft,
    saveChanges,
    changePhoto,
    reload,
  } = useManageDoctorProfileViewModel();

  const [feeInput, setFeeInput] = useState("");
  const [experienceInput, setExperienceInput] = useState("");

  const header = <Header title="Doctor Profile" showBack={false} right={<StaffMenu />} />;

  if (loading) {
    return (
      <Screen header={header}>
        <ScreenState type="loading" message="Loading doctor profile..." />
      </Screen>
    );
  }

  if (!selectedDoctor) {
    return (
      <Screen header={header}>
        <ScreenState
          type={error ? "error" : "empty"}
          title={error ? "Unable to load profile" : "No doctor found"}
          message={error ?? "Your clinic does not have a doctor profile to manage yet."}
          icon="people-outline"
          actionLabel="Refresh"
          onAction={reload}
        />
      </Screen>
    );
  }

  const footer = (
    <Button
      className="h-12"
      disabled={!hasChanges || saving}
      onPress={() => void saveChanges()}
    >
      {saving ? (
        <ActivityIndicator size="small" color={colors.surface} />
      ) : (
        <Text className="font-inter-semibold">Save changes</Text>
      )}
    </Button>
  );

  return (
    <Screen scroll header={header} footer={footer}>
      <View className="gap-lg pt-lg">
        <View className="items-center gap-md rounded-md bg-primary px-lg py-lg">
          <DoctorPhotoPicker
            photoUrl={selectedDoctor.photoUrl}
            gender={selectedDoctor.gender}
            uploading={uploadingPhoto}
            onChange={() => void changePhoto()}
          />
          <View className="items-center gap-xs">
            <Text numberOfLines={1} className="font-inter-bold text-xl text-white">
              {draft.name || selectedDoctor.name}
            </Text>
            <Text numberOfLines={1} className="text-md text-white/80">
              {draft.specialty || selectedDoctor.specialty}
            </Text>
          </View>
          {selectedDoctor.rating !== undefined && (
            <View className="flex-row items-center gap-xs rounded-pill bg-white/20 px-md py-xs">
              <Ionicons name="star" size={14} color="white" />
              <Text className="text-md font-inter-semibold text-white">
                {selectedDoctor.rating}
              </Text>
            </View>
          )}
        </View>

        {error && <Notice type="error" message={error} />}
        {successMessage && <Notice type="success" message={successMessage} />}

        <View className="gap-md rounded-xl border border-border bg-surface p-md">
          <SectionTitle icon="person-outline" title="Basic information" />

          <View className="flex-row">
            <Field label="Full name">
              <Input
                value={draft.name ?? ""}
                onChangeText={(value) => updateDraft("name", value)}
                placeholder="Doctor's name"
                className="h-12"
              />
            </Field>
          </View>

          <View className="flex-row">
            <Field label="Specialty">
              <Input
                value={draft.specialty ?? ""}
                onChangeText={(value) => updateDraft("specialty", value)}
                placeholder="Medical specialty"
                className="h-12"
              />
            </Field>
          </View>

          <View className="flex-row">
            <Field label="Bio">
              <Input
                value={draft.bio ?? ""}
                onChangeText={(value) => updateDraft("bio", value)}
                placeholder="Short professional biography"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="h-28 py-sm"
              />
            </Field>
          </View>
        </View>

        <View className="gap-md rounded-xl border border-border bg-surface p-md">
          <SectionTitle icon="briefcase-outline" title="Practice details" />

          <View className="flex-row gap-md">
            <Field label="Fee (EGP)">
              <Input
                value={feeInput !== "" ? feeInput : String(draft.consultationFee ?? "")}
                onChangeText={(value) => {
                  setFeeInput(value);
                  const parsed = Number(value);
                  if (value.trim() !== "" && Number.isFinite(parsed)) {
                    updateDraft("consultationFee", parsed);
                  }
                }}
                placeholder="300"
                keyboardType="decimal-pad"
                className="h-12"
              />
            </Field>

            <Field label="Experience (years)">
              <Input
                value={
                  experienceInput !== "" ? experienceInput : String(draft.yearsOfExperience ?? "")
                }
                onChangeText={(value) => {
                  setExperienceInput(value);
                  const parsed = Number(value);
                  if (value.trim() !== "" && Number.isInteger(parsed)) {
                    updateDraft("yearsOfExperience", parsed);
                  }
                }}
                placeholder="10"
                keyboardType="number-pad"
                className="h-12"
              />
            </Field>
          </View>
        </View>

        <ActionRow
          icon="time-outline"
          title="Manage schedule"
          hint="Working hours and appointment slots"
          onPress={() =>
            router.push({
              pathname: "/(staff)/manage-doctor-schedule",
              params: { doctorId: selectedDoctor.id },
            })
          }
        />
      </View>
    </Screen>
  );
}
