export function FingerprintMark({
  className = "h-7 w-7",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* inner core */}
      <ellipse cx="16" cy="16" rx="2.5" ry="3.5" strokeWidth="1.15" />

      {/* ridge 2 */}
      <ellipse
        cx="16"
        cy="16"
        rx="5.5"
        ry="7.5"
        strokeWidth="1.15"
        strokeDasharray="3 1.6 4 1.6 2.5 1.6"
      />

      {/* ridge 3 */}
      <ellipse
        cx="16"
        cy="16"
        rx="8.5"
        ry="11"
        strokeWidth="1.15"
        strokeDasharray="4 1.6 5 1.6 3.5 1.6 4.5 1.6"
      />

      {/* ridge 4 — outer */}
      <ellipse
        cx="16"
        cy="16"
        rx="11"
        ry="13.5"
        strokeWidth="1.15"
        strokeDasharray="5 1.6 6 1.6 4 1.6 5.5 1.6 4.5 1.6"
      />
    </svg>
  );
}
