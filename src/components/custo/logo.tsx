export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <circle cx="15" cy="17" r="12" fill="var(--primary)" opacity="0.9" />
        <path d="M15 17 L15 5 A12 12 0 0 1 27 17 Z" fill="var(--card)" />
        <path d="M18 2 A12 12 0 0 1 30 14 L18 14 Z" fill="var(--primary)" />
      </svg>
      <span className="text-xl font-extrabold tracking-tight">custocerto</span>
    </div>
  );
}
