import "server-only";

export function secretKey() {
  return process.env.SECRET_KEY ?? "dev-key";
}
