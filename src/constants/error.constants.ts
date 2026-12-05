export const GENERIC_ERRORS = {
  SOMETHING_WENT_WRONG: "Something went wrong. Please try again.",
};

export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: "Incorrect email or password",
  EMAIL_TAKEN: "An account with this email already exists",
  USER_NOT_FOUND: "User not found",
  ACCOUNT_CREATION_FAILED: "Could not create your account",
  INVALID_RESET_CODE: "The code is incorrect or has expired",
  GOOGLE_LOGIN_FAILED: "Could not sign in with Google",
};

export const DOCTOR_ERRORS = {
  LOAD_FAILED: "Could not load doctors",
  NOT_FOUND: "Doctor not found",
  UPDATE_FAILED: "Could not update the doctor profile",
};

export const CLINIC_ERRORS = {
  LOAD_FAILED: "Could not load clinics",
  NOT_FOUND: "Clinic not found",
};

export const SLOT_ERRORS = {
  LOAD_FAILED: "Could not load the appointment slot",
  UPDATE_FAILED: "Could not update the appointment slot",
  NOT_FOUND: "Slot not found",
  TAKEN: "This slot is no longer available",
  NOT_SELECTED: "Please select a time slot",
};

export const APPOINTMENT_ERRORS = {
  LOAD_FAILED: "Could not load your appointments",
  BOOK_FAILED: "Could not book the appointment",
  UPDATE_FAILED: "Could not update the appointment",
  NOT_FOUND: "Appointment not found",
  CANNOT_CANCEL: "Only upcoming appointments can be cancelled",
  CANNOT_RESCHEDULE: "Only upcoming appointments can be rescheduled",
};

export const LOCATION_ERRORS = {
  UNAVAILABLE: "Could not get your location. Check that location services are on.",
};

export const NOTIFICATION_ERRORS = {
  LOAD_FAILED: "Could not load your notifications",
  CREATE_FAILED: "Could not create the notification",
  UPDATE_FAILED: "Could not update the notification",
};

export const PROFILE_ERRORS = {
  LOAD_FAILED: "Could not load your profile",
  SAVE_FAILED: "Could not save your profile",
  UPDATE_FAILED: "Could not update your profile",
};

export const CALENDAR_ERRORS = {
  SIGN_IN_REQUIRED: "Sign in with Google to add this to your calendar",
  ADD_FAILED: "Could not add the appointment to your calendar",
};

export const STAFF_ERRORS = {
  LOAD_DASHBOARD_FAILED: "Could not load dashboard information",
  LOAD_SCHEDULE_FAILED: "Could not load the doctor schedule",
  UPDATE_SCHEDULE_FAILED: "Could not update the doctor schedule",
  LOAD_SLOTS_FAILED: "Could not load appointment slots",
  ADD_SLOT_FAILED: "Could not add the appointment slot",
  REMOVE_SLOT_FAILED: "Could not remove the appointment slot",
};