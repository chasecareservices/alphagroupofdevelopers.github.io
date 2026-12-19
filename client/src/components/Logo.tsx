import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** Show "Group of Developers" under the wordmark. */
  showTagline?: boolean;
}

/**
 * The Alpha wordmark. The image is used as a mask filled with the current
 * text colour, so the same file works on light, dark and coloured backgrounds:
 * set the colour with a text-* class.
 */
export default function Logo({ className, showTagline = true }: LogoProps) {
  return (
    <span className={cn("inline-flex flex-col items-start leading-none", className)}>
      <span
        role="img"
        aria-label="Alpha Group of Developers"
        className="block h-8 md:h-9 aspect-[686/247] bg-current"
        style={{
          WebkitMaskImage: "url(/logo-wordmark.png)",
          maskImage: "url(/logo-wordmark.png)",
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        }}
      />
      {showTagline && (
        <span
          aria-hidden="true"
          className="mt-1 w-full text-center font-sans text-[7px] md:text-[8px] font-medium uppercase tracking-[0.32em]"
        >
          Group of Developers
        </span>
      )}
    </span>
  );
}
