import {
  APPOINTMENT_ERRORS,
  AUTH_ERRORS,
  CALENDAR_ERRORS,
  CLINIC_ERRORS,
  DOCTOR_ERRORS,
  GENERIC_ERRORS,
  LOCATION_ERRORS,
  SLOT_ERRORS,
} from "@/constants/error.constants";

export class RepositoryError extends Error {
  constructor(message = GENERIC_ERRORS.SOMETHING_WENT_WRONG) {
    super(message);
    this.name = "RepositoryError";
  }
}

export function getErrorMessage(error: unknown): string {
  return error instanceof RepositoryError
    ? error.message
    : GENERIC_ERRORS.SOMETHING_WENT_WRONG;
}

export class InvalidCredentialsError extends RepositoryError {
  constructor() {
    super(AUTH_ERRORS.INVALID_CREDENTIALS);
    this.name = "InvalidCredentialsError";
  }
}

export class EmailTakenError extends RepositoryError {
  constructor() {
    super(AUTH_ERRORS.EMAIL_TAKEN);
    this.name = "EmailTakenError";
  }
}

export class InvalidResetCodeError extends RepositoryError {
  constructor() {
    super(AUTH_ERRORS.INVALID_RESET_CODE);
    this.name = "InvalidResetCodeError";
  }
}

export class DoctorNotFoundError extends RepositoryError {
  constructor() {
    super(DOCTOR_ERRORS.NOT_FOUND);
    this.name = "DoctorNotFoundError";
  }
}

export class ClinicNotFoundError extends RepositoryError {
  constructor() {
    super(CLINIC_ERRORS.NOT_FOUND);
    this.name = "ClinicNotFoundError";
  }
}

export class SlotNotFoundError extends RepositoryError {
  constructor() {
    super(SLOT_ERRORS.NOT_FOUND);
    this.name = "SlotNotFoundError";
  }
}

export class SlotTakenError extends RepositoryError {
  constructor() {
    super(SLOT_ERRORS.TAKEN);
    this.name = "SlotTakenError";
  }
}

export class AppointmentNotFoundError extends RepositoryError {
  constructor() {
    super(APPOINTMENT_ERRORS.NOT_FOUND);
    this.name = "AppointmentNotFoundError";
  }
}

export class LocationUnavailableError extends RepositoryError {
  constructor() {
    super(LOCATION_ERRORS.UNAVAILABLE);
    this.name = "LocationUnavailableError";
  }
}

export class UserNotFoundError extends RepositoryError {
  constructor() {
    super(AUTH_ERRORS.USER_NOT_FOUND);
    this.name = "UserNotFoundError";
  }
}

export class CalendarTokenMissingError extends RepositoryError {
  constructor() {
    super(CALENDAR_ERRORS.SIGN_IN_REQUIRED);
    this.name = "CalendarTokenMissingError";
  }
}
