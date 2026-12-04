import type { Doctor } from "@/models/doctor.model";
import { getDoctorPhotoSource } from "@/utils/doctorPhoto";
import { Image } from "expo-image";
import { View } from "react-native";

type DoctorPhotoProps = {
  doctor: Doctor;
  className?: string;
};

export function DoctorPhoto({ doctor, className = "" }: DoctorPhotoProps) {
  return (
    <View
      className={`items-center justify-center overflow-hidden bg-secondary ${className}`}
    >
      <Image
        source={getDoctorPhotoSource(doctor.photoUrl, doctor.gender)}
        style={{ width: "100%", height: "100%" }}
        contentFit="cover"
        contentPosition="top"
      />
    </View>
  );
}
