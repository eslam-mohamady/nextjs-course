const formatter = new Intl.NumberFormat("ar-EG", {
  style: "currency",
  currency: "EGP",
});

export function fmtPrice(cents) {
  return formatter.format(cents / 100);
}
