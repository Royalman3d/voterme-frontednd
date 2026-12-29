import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import * as motion from "motion/react-client";

type Props = {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  size?: "sm" | "md";
};

export function OffsetButton({
  children,
  onClick,
  href,
  disabled,
  size = "sm",
}: Props) {
  const shadow =
    size === "sm"
      ? "translate-x-1.5 translate-y-1.5"
      : "translate-x-2 translate-y-2";
  const padding = size === "sm" ? "px-5 py-3" : "px-6 py-4";
  const hoverShift = size === "sm" ? 1.5 : 2;

  const canInteract = !disabled;
  const whileHover = canInteract ? { x: hoverShift, y: hoverShift } : undefined;
  const whileTap = canInteract ? { x: 0, y: 0 } : undefined;

  const className = `relative inline-flex items-center gap-3 bg-stone-950 ${padding} text-xs font-semibold tracking-normal text-stone-50 transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40`;

  return (
    <div className="relative inline-flex">
      <span
        className={`absolute inset-0 ${shadow} bg-emerald-700`}
        aria-hidden="true"
      />
      {href ? (
        <motion.a
          href={href}
          whileHover={whileHover}
          whileTap={whileTap}
          className={className}
        >
          {children}
          <ArrowUpRightIcon className="h-4 w-4" />
        </motion.a>
      ) : (
        <motion.button
          type="button"
          onClick={onClick}
          disabled={disabled}
          whileHover={whileHover}
          whileTap={whileTap}
          className={className}
        >
          {children}
          <ArrowUpRightIcon className="h-4 w-4" />
        </motion.button>
      )}
    </div>
  );
}
