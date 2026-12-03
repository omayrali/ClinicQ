import { AUTH_ERRORS, GENERIC_ERRORS } from "@/constants/error.constants";

export class RepositoryError extends Error {
  constructor(message = GENERIC_ERRORS.SOMETHING_WENT_WRONG) {
    super(message);
    this.name = "RepositoryError";
  }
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

export class UserNotFoundError extends RepositoryError {
  constructor() {
    super(AUTH_ERRORS.USER_NOT_FOUND);
    this.name = "UserNotFoundError";
  }
}
