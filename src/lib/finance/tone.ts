export function amountTone(amount: number | null): "" | "text-success" | "text-danger" {
  if (amount === null || amount === 0) {
    return "";
  }
  return amount > 0 ? "text-success" : "text-danger";
}
