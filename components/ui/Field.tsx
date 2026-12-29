import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

function Field({
  id,
  label,
  error,
  optional,
  hint,
  counter,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  hint?: string;
  counter?: string;
  children: ReactNode;
}) {
  const errorId = `${id}-error`;
  const control =
    error &&
    isValidElement(children) &&
    typeof children.type === "string" &&
    (children.type === "input" ||
      children.type === "textarea" ||
      children.type === "select")
      ? cloneElement(children as ReactElement<Record<string, unknown>>, {
          "aria-invalid": true,
          "aria-describedby": [
            (children.props as Record<string, unknown>)["aria-describedby"],
            errorId,
          ]
            .filter(Boolean)
            .join(" "),
        })
      : children;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-baseline justify-between text-[12px] font-semibold text-[#3a463a]"
      >
        <span>{label}</span>
        <span className="text-[11px] font-normal tabular-nums text-soft">
          {counter ?? hint ?? (optional ? "Optional" : "")}
        </span>
      </label>
      {control}
      {error && (
        <p id={errorId} role="alert" className="text-[11px] font-semibold text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}

export default Field;
