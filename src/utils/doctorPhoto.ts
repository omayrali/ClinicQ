import { DOCTOR_PLACEHOLDER } from "@/constants/image.constants";

export function getDoctorPhotoSource(photoUrl?: string) {
  return photoUrl ? { uri: photoUrl } : DOCTOR_PLACEHOLDER;
}
