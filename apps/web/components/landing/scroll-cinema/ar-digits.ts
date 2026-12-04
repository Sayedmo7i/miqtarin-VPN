const EASTERN = "٠١٢٣٤٥٦٧٨٩";

export function arDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => EASTERN[Number(d)] ?? d);
}