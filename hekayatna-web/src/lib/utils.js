// دمج الـ classes: بيشيل الـ false والـ null
export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

const rtf = new Intl.RelativeTimeFormat("ar", { numeric: "auto" });
const UNITS = [
  ["year", 31536000],
  ["month", 2592000],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

// تاريخ نسبي من غير مكتبة: "منذ 3 أيام"
export function timeAgo(date) {
  const seconds = Math.round((new Date(date).getTime() - Date.now()) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "الآن";
}

export function initials(name = "") {
  // بنشيل "ال" التعريف عشان الحروف تفرق: "الصبر الوقت" => "صو"
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w.replace(/^ال/, "")[0] ?? w[0]).join("");
}

// params في Next بتيجي percent-encoded لو الـ slug عربي. لازم نفكها قبل ما نستخدمها تاني.
export function decodeParam(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
