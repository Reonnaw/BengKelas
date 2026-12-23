/** Muncul di tengah kanan selama kode dan bahan model 3D disiapkan. */
export function LoadingModel() {
  return (
    <p role="status" className="absolute top-1/2 right-4 text-muted sm:right-6">
      Memuat model 3D...
    </p>
  );
}
