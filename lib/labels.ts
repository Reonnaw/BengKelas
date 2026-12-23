const listFormat = new Intl.ListFormat("id");

/** Menggabungkan nama part di tengah kalimat. Singkatan seperti V-belt dan CVT tidak dikecilkan. */
export function joinLabels(labels: readonly string[]) {
  return listFormat.format(
    labels.map((label) => (/^[A-Z][a-z]/.test(label) ? label[0].toLowerCase() + label.slice(1) : label)),
  );
}
