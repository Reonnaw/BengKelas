/** Muncul di tengah kanan selama kode dan bahan model disiapkan. */
function LoadingText({ children }: { children: string }) {
  return (
    <p role="status" className="absolute top-1/2 right-4 text-muted sm:right-6">
      {children}
    </p>
  );
}

export const LoadingModel = () => <LoadingText>Memuat model 3D...</LoadingText>;
export const LoadingPicture = () => <LoadingText>Memuat gambar 2D...</LoadingText>;
