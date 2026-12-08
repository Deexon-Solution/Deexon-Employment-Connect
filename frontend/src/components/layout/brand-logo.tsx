import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  tone?: "light" | "dark";
  showName?: boolean;
  size?: 32 | 48;
  href?: string;
};

export function BrandLogo({
  tone = "light",
  showName = true,
  size = 32,
  href = "/",
}: BrandLogoProps) {
  const width = size;
  const height = size === 32 ? 31 : 46;

  return (
    <Link
      href={href}
      aria-label={href === "/" ? "DX Connect home" : "DX Connect dashboard"}
      className="flex min-h-11 items-center gap-[10px]"
    >
      <Image
        src={tone === "light" ? "/brand/dx-mark-light.svg" : "/brand/dx-mark.svg"}
        alt=""
        width={width}
        height={height}
        className="shrink-0"
        style={{ width, height }}
        priority
      />
      {showName && (
        <span className="font-display text-[22px] leading-none tracking-[.02em]">DX CONNECT</span>
      )}
    </Link>
  );
}
