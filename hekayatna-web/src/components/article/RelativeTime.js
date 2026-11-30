"use client";

import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/utils";

const dateFmt = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeZone: "UTC" });

// Date.now() مينفعش وقت الـ prerender. فبنطبع تاريخ ثابت، وبعد الـ mount بنحوّله لنص نسبي.
export default function RelativeTime({ date }) {
  const [text, setText] = useState(() => dateFmt.format(new Date(date)));

  useEffect(() => {
    // Hydration sync with browser-only state; static server markup remains stable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(timeAgo(date));
  }, [date]);

  return <time dateTime={date}>{text}</time>;
}
