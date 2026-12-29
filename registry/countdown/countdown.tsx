"use client";

// ui-registry: countdown v0.6.0
import type { ICountdownProps } from "./countdown.interface";
import { formatRemaining, toAnnouncement } from "./countdown.util";
import { useCountdown } from "./use-countdown";

export function Countdown({
  expiresAt,
  serverNow,
  receivedAt,
  onExpire,
  expiredText = "Tempo esgotado",
  ...spanProps
}: ICountdownProps) {
  const { remainingSeconds, isExpired } = useCountdown({
    expiresAt,
    serverNow,
    receivedAt,
    onExpire,
  });
  let text = formatRemaining(remainingSeconds);
  let announcement = toAnnouncement(remainingSeconds);
  if (isExpired) {
    text = expiredText;
    announcement = expiredText;
  }

  return (
    <span {...spanProps}>
      {/* role="timer" é lido quando a pessoa chega nele, e não a cada mudança. */}
      <span role="timer" aria-hidden={isExpired} className="tabular-nums">
        {text}
      </span>
      <span className="relative">
        <span role="status" className="sr-only">
          {announcement}
        </span>
      </span>
    </span>
  );
}
