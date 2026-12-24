import { useEffect, useRef } from "react";

/** Menggeser isi daftar supaya pilihan yang sedang dibuka terlihat. Halamannya sendiri tidak ikut bergeser. */
export function useCurrentInView<List extends HTMLElement>(current: string | number | null) {
  const listRef = useRef<List>(null);

  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !item) return;
    list.scrollLeft = item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2;
    list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
  }, [current]);

  return listRef;
}
