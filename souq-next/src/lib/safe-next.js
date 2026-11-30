export function safeNext(value) {
  if (typeof value !== "string") return "/orders";
  if (!value.startsWith("/") || value.startsWith("//")) return "/orders";
  return value;
}
