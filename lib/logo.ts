/**
 * Bentuk logo BengKelas: huruf B yang dibuat seperti alat dari pelat baja.
 * Punggungnya bergaris seperti alat ukur, lubang segi enamnya seukuran mur,
 * dan lubang bundarnya adalah poros roda.
 */
export const LOGO_BOX = { width: 47, height: 56 };

/** Pelat huruf B tanpa lubang. Punggungnya sengaja dibiarkan terbuka untuk garis ukur. */
const OUTLINE = "M0 0H28A14 14 0 0 1 37.87 23.93A17 17 0 0 1 30 56H0";
/** Lubang bundar, poros roda. */
export const LOGO_AXLE = "M18.7 39a8.8 8.8 0 1 0 17.6 0a8.8 8.8 0 1 0 -17.6 0Z";

/** Mur segi enam. Selalu diwarnai kuning, seperti part yang sedang dikerjakan. */
export const LOGO_NUT = "M33.7 14L29.6 21.1H21.4L17.3 14L21.4 6.9H29.6Z";

/** Takik garis ukur di punggung huruf B. */
export const LOGO_TICKS = "M0 6.5h9v3h-9ZM0 16.5h5.5v3h-5.5ZM0 26.5h9v3h-9ZM0 36.5h5.5v3h-5.5ZM0 46.5h9v3h-9Z";

/** Garis ukur panjang dan pendek bergantian, seperti di penggaris. */
export const LOGO_PLATE = `${OUTLINE}V49.5h9v-3h-9V39.5h5.5v-3h-5.5V29.5h9v-3h-9V19.5h5.5v-3h-5.5V9.5h9v-3h-9Z${LOGO_AXLE}`;

/** Untuk ukuran kecil: garis ukurnya lebih sedikit dan lebih tebal supaya tidak menyatu. */
export const LOGO_PLATE_SMALL = `${OUTLINE}V45h8v-4h-8V30h8v-4h-8V15h8v-4h-8Z${LOGO_AXLE}`;
