export default function Loading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-ink px-6"
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="flex items-center gap-3 font-code text-14 text-haze">
        <span
          className="inline-block h-2.5 w-2.5 rounded-full bg-signal"
          aria-hidden="true"
        />
        <span>Loading /tap-to-server</span>
      </div>
    </div>
  );
}
