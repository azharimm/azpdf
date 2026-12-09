/**
 * Ilustrasi dekoratif untuk landing (Fase 2). Ini BUKAN konten dokumen nyata —
 * hanya SVG tiruan bergaya halaman A4 dan foto abstrak, dipindahkan apa adanya
 * dari paket redesign (`src/core.js`: `AZ.page`, `AZ.photo`). Semua nilai
 * bersifat statis/tepercaya sehingga aman disuntikkan lewat innerHTML.
 */

export const DOC_COLORS = [
  "#dc2626",
  "#2563eb",
  "#059669",
  "#d97706",
  "#7c3aed",
  "#0891b2",
] as const;

export function docColor(index: number): string {
  return DOC_COLORS[index % DOC_COLORS.length];
}

/** Tiruan thumbnail halaman A4 dengan warna sumber dokumen dan varian tata letak. */
export function pageSvg(color: string, idx: number, variant?: number): string {
  const v = variant != null ? variant : idx % 4;
  const line = (y: number, w: number, o = 0.18) =>
    `<rect x="22" y="${y}" width="${w}" height="5" rx="2.5" fill="#16181d" opacity="${o}"/>`;

  let s =
    '<svg viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"><rect width="210" height="297" fill="#fff"/>';

  if (v === 0) {
    s +=
      `<rect x="0" y="0" width="210" height="104" fill="${color}" opacity=".1"/>` +
      `<rect x="22" y="40" width="40" height="6" rx="3" fill="${color}"/>` +
      '<rect x="22" y="56" width="140" height="13" rx="4" fill="#16181d" opacity=".82"/>' +
      '<rect x="22" y="75" width="96" height="13" rx="4" fill="#16181d" opacity=".82"/>';
    for (let i = 0; i < 8; i++) s += line(130 + i * 14, i % 3 === 2 ? 120 : 166);
    s += `<rect x="22" y="252" width="62" height="5" rx="2.5" fill="${color}" opacity=".6"/>`;
  } else if (v === 1) {
    s +=
      '<rect x="22" y="26" width="90" height="9" rx="3" fill="#16181d" opacity=".75"/>' +
      `<rect x="22" y="41" width="30" height="4" rx="2" fill="${color}"/>`;
    for (let i = 0; i < 13; i++) s += line(60 + i * 13, i % 4 === 3 ? 110 : 166);
    s +=
      `<rect x="22" y="236" width="166" height="34" rx="5" fill="${color}" opacity=".09"/>` +
      `<rect x="30" y="246" width="90" height="5" rx="2.5" fill="${color}" opacity=".55"/>` +
      `<rect x="30" y="256" width="130" height="5" rx="2.5" fill="${color}" opacity=".3"/>`;
  } else if (v === 2) {
    s += '<rect x="22" y="26" width="110" height="9" rx="3" fill="#16181d" opacity=".75"/>';
    s += `<rect x="22" y="50" width="166" height="16" rx="3" fill="${color}" opacity=".85"/>`;
    for (let r = 0; r < 7; r++) {
      s += `<rect x="22" y="${70 + r * 17}" width="166" height="14" rx="2" fill="${
        r % 2 ? "#f3f1ec" : "#fff"
      }"/>`;
      for (let c = 0; c < 3; c++)
        s += `<rect x="${30 + c * 56}" y="${75 + r * 17}" width="${
          c ? 30 : 40
        }" height="4" rx="2" fill="#16181d" opacity=".25"/>`;
    }
    for (let i = 0; i < 5; i++) s += line(205 + i * 13, i === 4 ? 100 : 166);
  } else {
    s += '<rect x="22" y="26" width="80" height="9" rx="3" fill="#16181d" opacity=".75"/>';
    const hs = [44, 70, 56, 92, 78, 110];
    hs.forEach((h, i) => {
      s += `<rect x="${30 + i * 26}" y="${160 - h}" width="16" height="${h}" rx="3" fill="${color}" opacity="${
        i === 5 ? 0.95 : 0.35 + i * 0.08
      }"/>`;
    });
    s += '<rect x="22" y="162" width="166" height="1.5" fill="#16181d" opacity=".2"/>';
    for (let i = 0; i < 7; i++) s += line(182 + i * 13, i % 3 === 2 ? 120 : 166);
  }

  s += `<text x="188" y="285" font-family="monospace" font-size="8" fill="#16181d" opacity=".35" text-anchor="end">${
    idx + 1
  }</text></svg>`;
  return s;
}

/** Foto abstrak untuk kartu "Gambar ke PDF" (tanpa foto nyata). */
export function photoSvg(kind?: "scan" | "doc"): string {
  if (kind === "scan") {
    return (
      '<svg viewBox="0 0 800 1100" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="1100" fill="#e8eef9"/><rect x="60" y="60" width="680" height="980" rx="10" fill="#fff"/><rect x="110" y="120" width="300" height="26" rx="8" fill="#2563eb" opacity=".8"/>' +
      Array.from(
        { length: 16 },
        (_, i) =>
          `<rect x="110" y="${190 + i * 44}" width="${
            i % 4 === 3 ? 380 : 580
          }" height="14" rx="7" fill="#16181d" opacity=".14"/>`,
      ).join("") +
      "</svg>"
    );
  }
  if (kind === "doc") {
    return (
      '<svg viewBox="0 0 900 1200" xmlns="http://www.w3.org/2000/svg"><rect width="900" height="1200" fill="#fdf6e9"/><rect x="90" y="110" width="720" height="980" rx="14" fill="#fff" transform="rotate(-2 450 600)"/><rect x="150" y="190" width="260" height="30" rx="8" fill="#d97706" opacity=".8" transform="rotate(-2 450 600)"/>' +
      Array.from(
        { length: 12 },
        (_, i) =>
          `<rect x="150" y="${270 + i * 56}" width="${
            i % 3 === 2 ? 400 : 600
          }" height="16" rx="8" fill="#16181d" opacity=".14" transform="rotate(-2 450 600)"/>`,
      ).join("") +
      "</svg>"
    );
  }
  return (
    '<svg viewBox="0 0 1200 900" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="az-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fca5a5"/><stop offset=".55" stop-color="#fde68a"/><stop offset="1" stop-color="#fef3c7"/></linearGradient></defs><rect width="1200" height="900" fill="url(#az-sky)"/><circle cx="840" cy="330" r="96" fill="#fff7ed" opacity=".95"/><path d="M0 610 Q220 450 420 560 T820 520 T1200 560 V900 H0Z" fill="#b91c1c" opacity=".55"/><path d="M0 700 Q300 580 600 690 T1200 650 V900 H0Z" fill="#7f1d1d" opacity=".75"/><path d="M0 800 Q400 720 800 790 T1200 780 V900 H0Z" fill="#450a0a" opacity=".85"/></svg>'
  );
}
