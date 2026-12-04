import Image from "next/image";
import { cn } from "@/lib/utils";

export interface PaymentMark {
  id: "vodafone_cash" | "instapay";
  name: string;
  src: string;
  width: number;
}

const MARK_INTRINSIC_HEIGHT = 64;

export const PAYMENT_MARKS: readonly PaymentMark[] = [
  { id: "vodafone_cash", name: "فودافون كاش", src: "/assets/payments/vodafone-cash.svg", width: 240 },
  { id: "instapay", name: "إنستاباي", src: "/assets/payments/instapay.svg", width: 183 },
];

export const PAYMENT_NAMES = PAYMENT_MARKS.map((mark) => mark.name).join(" أو ");

const MARK_HEIGHT = {
  sm: "h-9",
  lg: "h-14",
} as const;

export function PaymentMarksStrip({
  size = "lg",
  className,
}: {
  size?: keyof typeof MARK_HEIGHT;
  className?: string;
}) {
  return (
    <ul aria-label="طرق الدفع" className={cn("flex flex-wrap gap-3", className)}>
      {PAYMENT_MARKS.map((mark) => (
        <li key={mark.id}>
          <Image
            src={mark.src}
            alt={mark.name}
            width={mark.width}
            height={MARK_INTRINSIC_HEIGHT}
            className={cn("w-auto", MARK_HEIGHT[size])}
          />
        </li>
      ))}
    </ul>
  );
}
