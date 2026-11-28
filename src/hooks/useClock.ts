import { useEffect, useState } from 'react';

// Hours (24h clock) when the sky changes. Edit these to taste.
const SUNRISE_START = 5; // starts getting lighter
const SUNRISE_END = 7; // fully day
const SUNSET_START = 17; // starts getting darker
const SUNSET_END = 20; // fully night

// To test without waiting for sunset, add ?hour=19 to the URL
function getNow(): Date {
  const now = new Date();
  const override = new URLSearchParams(window.location.search).get('hour');
  if (override !== null && !isNaN(Number(override))) {
    now.setHours(Number(override));
  }
  return now;
}

// 1 = full daylight, 0 = full night
function getDaylight(date: Date): number {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= SUNRISE_END && h <= SUNSET_START) return 1;
  if (h > SUNSET_START && h < SUNSET_END) {
    return 1 - (h - SUNSET_START) / (SUNSET_END - SUNSET_START);
  }
  if (h >= SUNRISE_START && h < SUNRISE_END) {
    return (h - SUNRISE_START) / (SUNRISE_END - SUNRISE_START);
  }
  return 0;
}

export function useClock(): { now: Date; daylight: number } {
  const [now, setNow] = useState<Date>(getNow);

  useEffect(() => {
    const id = setInterval(() => setNow(getNow()), 1000);
    return () => clearInterval(id);
  }, []);

  return { now, daylight: getDaylight(now) };
}