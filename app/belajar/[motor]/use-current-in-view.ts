import { useEffect, useRef } from "react";

/** Menggeser daftar mendatar supaya pilihan yang sedang dibuka terlihat di layar sempit. */
export function useCurrentInView(current: string | null) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && item) list.scrollLeft = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
  }, [current]);

  return listRef;
}
