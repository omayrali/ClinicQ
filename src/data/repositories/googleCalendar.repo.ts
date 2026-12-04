import { CALENDAR_ERRORS } from "@/constants/error.constants";
import { CalendarTokenMissingError, RepositoryError } from "@/utils/errors";

export type CalendarEvent = {
  title: string;
  description: string;
  location: string;
  date: string;
  startTime: string;
  endTime: string;
};

let googleToken: { token: string; expiresAt: number } | null = null;

export function saveGoogleToken(token: string, expiresInSeconds: number) {
  googleToken = { token, expiresAt: Date.now() + expiresInSeconds * 1000 };
}

export function clearGoogleToken() {
  googleToken = null;
}

export async function insertCalendarEvent(event: CalendarEvent): Promise<string> {
  if (!googleToken || googleToken.expiresAt <= Date.now()) {
    throw new CalendarTokenMissingError();
  }

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  let response: Response;

  try {
    response = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${googleToken.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          summary: event.title,
          description: event.description,
          location: event.location,
          start: {
            dateTime: `${event.date}T${event.startTime}:00`,
            timeZone,
          },
          end: {
            dateTime: `${event.date}T${event.endTime}:00`,
            timeZone,
          },
        }),
      },
    );
  } catch {
    throw new RepositoryError(CALENDAR_ERRORS.ADD_FAILED);
  }

  if (response.status === 401) {
    clearGoogleToken();
    throw new CalendarTokenMissingError();
  }

  if (!response.ok) {
    throw new RepositoryError(CALENDAR_ERRORS.ADD_FAILED);
  }

  const data = await response.json().catch(() => null);

  if (!data?.htmlLink) {
    throw new RepositoryError(CALENDAR_ERRORS.ADD_FAILED);
  }

  return data.htmlLink;
}
