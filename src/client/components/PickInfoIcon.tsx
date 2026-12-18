/**
 * An „i“ in the pick from the app's icon (D175): „O Zpěvňáku“'s icon, drawn with the same weight
 * as the Tabler icons beside it.
 */
export function PickInfoIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="76 72 360 376"
      fill="none"
      stroke="currentColor"
      strokeWidth={30}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M256 92c-88 0-146 38-146 98 0 84 86 196 146 236 60-40 146-152 146-236 0-60-58-98-146-98z" />
      <path d="M256 236v78" />
      <circle cx={256} cy={176} r={4} strokeWidth={36} />
    </svg>
  );
}
