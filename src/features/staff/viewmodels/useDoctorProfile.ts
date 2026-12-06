
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';

import { useSession } from '@/context/SessionContext';
import type { Doctor } from '@/models/doctor.model';
import {
  getDoctorByClinicId,
  updateDoctor,
  uploadDoctorPhoto,
} from '@/data/repositories/doctor.repo';
import { DOCTOR_ERRORS } from '@/constants/error.constants';
import { getErrorMessage } from '@/utils/errors';

type EditableDoctorFields = Partial<Omit<Doctor, 'id' | 'clinicId'>>;

function toDraft(doctor: Doctor): EditableDoctorFields {
  return {
    name: doctor.name,
    specialty: doctor.specialty,
    bio: doctor.bio,
    consultationFee: doctor.consultationFee,
    yearsOfExperience: doctor.yearsOfExperience,
    rating: doctor.rating,
  };
}

export function useManageDoctorProfileViewModel() {
  const clinicId = useSession().user?.clinicId;

  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [draft, setDraft] = useState<EditableDoctorFields>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadDoctor = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      if (!clinicId) {
        setSelectedDoctor(null);
        setDraft({});
        setError('Your staff account is not assigned to a clinic.');
        return;
      }

      const result = await getDoctorByClinicId(clinicId);

      setSelectedDoctor(result);
      setDraft(result ? toDraft(result) : {});
      
      if (!result) {
        setError(DOCTOR_ERRORS.NOT_FOUND);
      }
    } catch (err) {
      setSelectedDoctor(null);
      setDraft({});
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [clinicId]);

  useFocusEffect(
    useCallback(() => {
      void loadDoctor();
    }, [loadDoctor]),
  );

  const updateDraft = <K extends keyof EditableDoctorFields>(
    field: K,
    value: EditableDoctorFields[K],
  ) => {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError(null);
    setSuccessMessage(null);
  };

  const resetChanges = () => {
    if (!selectedDoctor) return;

    setDraft(toDraft(selectedDoctor));
    setError(null);
    setSuccessMessage(null);
  };

  const saveChanges = async () => {
    if (!selectedDoctor) {
      setError(DOCTOR_ERRORS.NOT_FOUND);
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccessMessage(null);

      const updatedDoctor = await updateDoctor(selectedDoctor.id, draft);

      setSelectedDoctor(updatedDoctor);
      setDraft(toDraft(updatedDoctor));
      setSuccessMessage('Doctor profile updated successfully.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const changePhoto = async () => {
    if (!selectedDoctor) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (result.canceled) return;

    try {
      setUploadingPhoto(true);
      setError(null);
      setSuccessMessage(null);

      const photoUrl = await uploadDoctorPhoto(
        selectedDoctor.id,
        result.assets[0].uri,
      );
      const updatedDoctor = await updateDoctor(selectedDoctor.id, { photoUrl });

      setSelectedDoctor(updatedDoctor);
      setSuccessMessage('Profile photo updated.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const editableFields = Object.keys(draft) as Array<
    keyof EditableDoctorFields
  >;

  const hasChanges =
    selectedDoctor !== null &&
    editableFields.some(
      (field) => draft[field] !== selectedDoctor[field as keyof Doctor],
    );

  return {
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
    resetChanges,
    reload: loadDoctor,
  };
}
