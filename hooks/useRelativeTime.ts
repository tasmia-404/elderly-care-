import React, { useState, useEffect } from 'react';

const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

// Defines the time divisions for calculating relative time
const DIVISIONS: { amount: number, name: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, name: 'seconds' },
  { amount: 60, name: 'minutes' },
  { amount: 24, name: 'hours' },
  { amount: 7, name: 'days' },
  { amount: 4.34524, name: 'weeks' },
  { amount: 12, name: 'months' },
  { amount: Number.POSITIVE_INFINITY, name: 'years' },
];

function formatTimeAgo(date: Date): string {
  let duration = (date.getTime() - new Date().getTime()) / 1000;

  for (let i = 0; i < DIVISIONS.length; i++) {
    const division = DIVISIONS[i];
    if (Math.abs(duration) < division.amount) {
      return formatter.format(Math.round(duration), division.name);
    }
    duration /= division.amount;
  }
  return date.toLocaleDateString();
}


export const useRelativeTime = (date: Date) => {
    const [relativeTime, setRelativeTime] = useState(() => formatTimeAgo(date));

    useEffect(() => {
        // Update immediately if the date prop changes
        setRelativeTime(formatTimeAgo(date));

        // Set up an interval to update the relative time every minute
        const interval = setInterval(() => {
            setRelativeTime(formatTimeAgo(date));
        }, 60000);

        // Cleanup interval on component unmount
        return () => clearInterval(interval);
    }, [date]);

    return relativeTime;
};
