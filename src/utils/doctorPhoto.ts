import {
  DOCTOR_PLACEHOLDER_FEMALE,
  DOCTOR_PLACEHOLDER_MALE,
} from "@/constants/image.constants";
import type { Gender } from "@/models/doctor.model";

const placeholders = {
  male: DOCTOR_PLACEHOLDER_MALE,
  female: DOCTOR_PLACEHOLDER_FEMALE,
};

export function getDoctorPhotoSource(
  photoUrl?: string,
  gender: Gender = "male",
) {
  return photoUrl ? { uri: photoUrl } : placeholders[gender];
}
