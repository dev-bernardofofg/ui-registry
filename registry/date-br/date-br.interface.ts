export interface IDateTimeParts {
  day: string;
  time: string;
  seconds: string;
  // A data e a hora do fuso, contadas como se fossem UTC.
  wallTimestamp: number;
}

// ui-registry: date-br v0.3.0
