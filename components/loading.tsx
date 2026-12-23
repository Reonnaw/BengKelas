export function Loading({ what }: { what: string }) {
  return (
    <p role="status" className="mx-auto max-w-2xl px-4 py-6 text-muted">
      Memuat {what}...
    </p>
  );
}
