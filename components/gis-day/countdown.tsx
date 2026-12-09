"use client";

import { useSyncExternalStore } from "react";
import { useFormatter, useTranslations } from "next-intl";

/** GIS Day is held worldwide on the third Wednesday of November. */
export function gisDay(year: number) {
  const first = new Date(year, 10, 1);
  const firstWednesday = 1 + ((3 - first.getDay() + 7) % 7);
  return new Date(year, 10, firstWednesday + 14);
}

function nextGisDay(now: Date) {
  const thisYear = gisDay(now.getFullYear());
  const endOfDay = new Date(thisYear);
  endOfDay.setDate(endOfDay.getDate() + 1);
  return now < endOfDay ? thisYear : gisDay(now.getFullYear() + 1);
}

const RING = 2 * Math.PI * 46;

/** A clock that ticks once per second; null during server render and hydration. */
function subscribe(onTick: () => void) {
  const id = window.setInterval(onTick, 1000);
  return () => window.clearInterval(id);
}
const getSecond = () => Math.floor(Date.now() / 1000);
const getServerSecond = () => null;

function useNow() {
  const second = useSyncExternalStore(subscribe, getSecond, getServerSecond);
  return second === null ? null : new Date(second * 1000);
}

export function Countdown() {
  const t = useTranslations("GisDay");
  const format = useFormatter();
  const now = useNow();

  const target = now ? nextGisDay(now) : null;
  const diff = now && target ? Math.max(0, target.getTime() - now.getTime()) : 0;
  const isToday = Boolean(now && target && diff === 0);

  const parts = [
    { key: "days", label: t("days"), value: Math.floor(diff / 86_400_000), max: 365 },
    { key: "hours", label: t("hours"), value: Math.floor(diff / 3_600_000) % 24, max: 24 },
    { key: "minutes", label: t("minutes"), value: Math.floor(diff / 60_000) % 60, max: 60 },
    { key: "seconds", label: t("seconds"), value: Math.floor(diff / 1000) % 60, max: 60 },
  ];

  return (
    <div className="flex flex-col items-center gap-8">
      <p className="text-lg text-white/80" aria-live="polite">
        {isToday ? t("today") : t("soon")}
        {target ? (
          <>
            {": "}
            <time dateTime={target.toISOString().slice(0, 10)} className="font-semibold text-white">
              {format.dateTime(target, { day: "numeric", month: "long", year: "numeric" })}
            </time>
          </>
        ) : null}
      </p>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6" aria-hidden={now ? undefined : true}>
        {parts.map((part) => (
          <li key={part.key} className="relative grid size-32 place-items-center sm:size-36">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-white/15"
              />
              <circle
                cx="50"
                cy="50"
                r="46"
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                className="stroke-brand transition-[stroke-dashoffset] duration-700 ease-out"
                strokeDasharray={RING}
                strokeDashoffset={now ? RING * (1 - part.value / part.max) : RING}
              />
            </svg>
            <div className="text-center">
              <span className="block font-heading text-4xl font-black tabular-nums">
                {now ? String(part.value).padStart(part.key === "days" ? 1 : 2, "0") : "–"}
              </span>
              <span className="text-xs tracking-wider text-white/70 uppercase">{part.label}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
