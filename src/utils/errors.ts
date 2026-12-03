import { ERROR_MESSAGES } from "@/constants/error.constants";

export class RepositoryError extends Error {
  constructor(message = ERROR_MESSAGES.generic) {
    super(message);
    this.name = "RepositoryError";
  }
}

export class InvalidCredentialsError extends RepositoryError {
  constructor() {
    super(ERROR_MESSAGES.invalidCredentials);
    this.name = "InvalidCredentialsError";
  }
}

export class EmailTakenError extends RepositoryError {
  constructor() {
    super(ERROR_MESSAGES.emailTaken);
    this.name = "EmailTakenError";
  }
}

export class UserNotFoundError extends RepositoryError {
  constructor() {
    super(ERROR_MESSAGES.userNotFound);
    this.name = "UserNotFoundError";
  }
}
