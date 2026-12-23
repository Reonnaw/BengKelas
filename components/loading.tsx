export function Loading({ what }: { what: string }) {
  return (
    <p role="status" className="mx-auto max-w-6xl px-4 pt-8 text-muted sm:px-6 sm:pt-12">
      Memuat {what}...
    </p>
  );
}
