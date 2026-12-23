"use client";

import { useEffect } from "react";
import { Page } from "@/components/page";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Page title="Halaman gagal dimuat">
      <p>Periksa koneksi internet, lalu coba lagi. Langkah yang sudah tersimpan tidak hilang.</p>
      <button type="button" className="btn btn-primary mt-6" onClick={retry}>
        Coba lagi
      </button>
    </Page>
  );
}
