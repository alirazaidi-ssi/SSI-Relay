import Image from "next/image";
import Link from "next/link";
import ssiLogo from "@/assets/ssi-logo.png";

export function SsiLogo({ href = "/app", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-3">
      <Image
        src={ssiLogo}
        alt="SSI"
        unoptimized
        width={compact ? 36 : 44}
        height={compact ? 36 : 44}
        className="h-9 w-auto object-contain"
        priority
      />
      {!compact && (
        <span className="text-sm font-semibold tracking-tight text-white">
          SSI <span className="text-red-500">Relay</span>
        </span>
      )}
    </Link>
  );
}
