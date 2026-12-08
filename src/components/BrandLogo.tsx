import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md";
  variant?: "light" | "dark";
}

export function BrandMark({
  className = "w-7 h-8",
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "dark";
}) {
  const bodyFill = variant === "dark" ? "#FFFFFF" : "#111111";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="10 0 76 96"
      className={className}
      aria-hidden="true"
    >
      <path
        fill={bodyFill}
        d="M84 42V40A14 14 0 0 0 70 26H26A14 14 0 0 0 12 40V80A14 14 0 0 0 26 94H70A14 14 0 0 0 84 80V55H48V69H68V75Q68 78 65 78H31Q28 78 28 75V45Q28 42 31 42Z"
      />
      <path
        fill="#2453FF"
        d="M29 21A19 19 0 0 1 67 21H57A9 9 0 0 0 39 21Z"
      />
    </svg>
  );
}

export default function BrandLogo({
  size = "md",
  variant = "light",
}: BrandLogoProps) {
  const iconSize = size === "sm" ? "w-[22px] h-[28px]" : "w-[25px] h-[32px]";
  const textSize = size === "sm" ? "text-base" : "text-base sm:text-lg";
  const textOffset = size === "sm" ? "translate-y-[3px]" : "translate-y-[3px] sm:translate-y-[4px]";
  const textColor = variant === "dark" ? "text-white" : "text-[#111111]";

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <BrandMark className={iconSize} variant={variant} />
      <span
        className={`${textSize} ${textOffset} font-bold tracking-tight leading-none ${textColor}`}
      >
        GUNG MART
      </span>
    </span>
  );
}
