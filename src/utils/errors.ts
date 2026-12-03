import { ERROR_MESSAGES } from "@/constants/error.constants";

export class RepositoryError extends Error {
  constructor(message = ERROR_MESSAGES.GENERIC) {
    super(message);
    this.name = "RepositoryError";
  }
}

export class InvalidCredentialsError extends RepositoryError {
  constructor() {
    super(ERROR_MESSAGES.INVALID_CREDENTIALS);
    this.name = "InvalidCredentialsError";
  }
}

export class EmailTakenError extends RepositoryError {
  constructor() {
    super(ERROR_MESSAGES.EMAIL_TAKEN);
    this.name = "EmailTakenError";
  }
}

export class UserNotFoundError extends RepositoryError {
  constructor() {
    super(ERROR_MESSAGES.USER_NOT_FOUND);
    this.name = "UserNotFoundError";
  }
}
