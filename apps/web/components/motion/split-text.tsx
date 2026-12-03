import { cn } from "@/lib/utils";

export function SplitText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const words = text.split(" ").filter((word) => word.length > 0);

  return (
    <span className={cn(className)}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="mq-split-word"
          style={{ animationDelay: `${index * 40}ms` }}
        >
          {word}
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
