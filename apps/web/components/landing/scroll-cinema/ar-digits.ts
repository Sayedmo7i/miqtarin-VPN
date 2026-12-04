const EASTERN = "٠١٢٣٤٥٦٧٨٩";

export function arDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => EASTERN[Number(d)] ?? d);
}

export type ArNoun = Record<Intl.LDMLPluralRule, string>;

export const AR_DAYS: ArNoun = {
  zero: "يوم",
  one: "يوم واحد",
  two: "يومان",
  few: "أيام",
  many: "يومًا",
  other: "يوم",
};

export const AR_DEVICES: ArNoun = {
  zero: "جهاز",
  one: "جهاز واحد",
  two: "جهازان",
  few: "أجهزة",
  many: "جهازًا",
  other: "جهاز",
};

const AR_PLURAL = new Intl.PluralRules("ar");

export function arCount(value: number, noun: ArNoun): string {
  const form = AR_PLURAL.select(value);
  return form === "one" || form === "two" ? noun[form] : `${arDigits(value)} ${noun[form]}`;
}
