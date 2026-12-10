// Lecture de la largeur et de la hauteur d'une image à partir de ses premiers
// octets (JPEG, PNG, WebP, AVIF, GIF), sans décoder l'image.
// Les dimensions renvoyées sont celles qu'affiche un navigateur
// (naturalWidth / naturalHeight) : l'orientation EXIF et la rotation AVIF sont
// prises en compte.

export interface Dimensions {
  largeur: number;
  hauteur: number;
  format: "jpeg" | "png" | "webp" | "avif" | "gif";
}

const ascii = (b: Uint8Array, debut: number, longueur: number) =>
  String.fromCharCode(...b.subarray(debut, debut + longueur));

function lirePng(b: Uint8Array): Dimensions | null {
  if (b.length < 24 || ascii(b, 12, 4) !== "IHDR") return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return { largeur: v.getUint32(16), hauteur: v.getUint32(20), format: "png" };
}

function lireGif(b: Uint8Array): Dimensions | null {
  if (b.length < 10) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return { largeur: v.getUint16(6, true), hauteur: v.getUint16(8, true), format: "gif" };
}

function lireWebp(b: Uint8Array): Dimensions | null {
  if (b.length < 30) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const bloc = ascii(b, 12, 4);
  if (bloc === "VP8 ") {
    return { largeur: v.getUint16(26, true) & 0x3fff, hauteur: v.getUint16(28, true) & 0x3fff, format: "webp" };
  }
  if (bloc === "VP8L") {
    const bits = v.getUint32(21, true);
    return { largeur: (bits & 0x3fff) + 1, hauteur: ((bits >> 14) & 0x3fff) + 1, format: "webp" };
  }
  if (bloc === "VP8X") {
    const largeur = 1 + (b[24] | (b[25] << 8) | (b[26] << 16));
    const hauteur = 1 + (b[27] | (b[28] << 8) | (b[29] << 16));
    return { largeur, hauteur, format: "webp" };
  }
  return null;
}

/** Orientation EXIF (1 à 8) lue dans un segment APP1, ou 1 si absente. */
function orientationExif(b: Uint8Array, debut: number, fin: number): number {
  if (fin - debut < 14 || ascii(b, debut, 4) !== "Exif") return 1;
  const tiff = debut + 6;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const le = ascii(b, tiff, 2) === "II";
  const ifd = tiff + v.getUint32(tiff + 4, le);
  if (ifd + 2 > fin) return 1;
  const n = v.getUint16(ifd, le);
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + i * 12;
    if (e + 12 > fin) break;
    if (v.getUint16(e, le) === 0x0112) {
      const o = v.getUint16(e + 8, le);
      return o >= 1 && o <= 8 ? o : 1;
    }
  }
  return 1;
}

function lireJpeg(b: Uint8Array): Dimensions | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let orientation = 1;
  let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) {
      i++;
      continue;
    }
    const marqueur = b[i + 1];
    if (marqueur === 0xff) {
      i++;
      continue;
    }
    // Marqueurs sans longueur
    if (marqueur === 0xd8 || marqueur === 0x01 || (marqueur >= 0xd0 && marqueur <= 0xd7)) {
      i += 2;
      continue;
    }
    if (marqueur === 0xd9 || marqueur === 0xda) return null; // fin ou début des données sans SOF
    const longueur = v.getUint16(i + 2);
    if (longueur < 2) return null;
    const debut = i + 4;
    const fin = Math.min(b.length, i + 2 + longueur);
    if (marqueur === 0xe1) {
      try {
        orientation = orientationExif(b, debut, fin);
      } catch {
        /* EXIF illisible : orientation normale */
      }
    }
    const estSof = marqueur >= 0xc0 && marqueur <= 0xcf && marqueur !== 0xc4 && marqueur !== 0xc8 && marqueur !== 0xcc;
    if (estSof) {
      if (debut + 5 > b.length) return null;
      const hauteur = v.getUint16(debut + 1);
      const largeur = v.getUint16(debut + 3);
      return orientation >= 5
        ? { largeur: hauteur, hauteur: largeur, format: "jpeg" }
        : { largeur, hauteur, format: "jpeg" };
    }
    i += 2 + longueur;
  }
  return null; // en-tête incomplet : il faut plus d'octets
}

function lireAvif(b: Uint8Array): Dimensions | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let meilleur: { largeur: number; hauteur: number } | null = null;
  let rotation = false;
  for (let i = 4; i + 16 <= b.length; i++) {
    if (b[i] === 0x69 && b[i + 1] === 0x73 && b[i + 2] === 0x70 && b[i + 3] === 0x65) {
      // « ispe » : version/flags (4 octets), largeur, hauteur
      const largeur = v.getUint32(i + 8);
      const hauteur = v.getUint32(i + 12);
      if (!meilleur || largeur * hauteur > meilleur.largeur * meilleur.hauteur) meilleur = { largeur, hauteur };
    } else if (b[i] === 0x69 && b[i + 1] === 0x72 && b[i + 2] === 0x6f && b[i + 3] === 0x74) {
      // « irot » : angle en quarts de tour
      rotation = (b[i + 4] & 1) === 1;
    }
  }
  if (!meilleur) return null;
  return rotation
    ? { largeur: meilleur.hauteur, hauteur: meilleur.largeur, format: "avif" }
    : { ...meilleur, format: "avif" };
}

/** Renvoie les dimensions, ou null si les octets fournis ne suffisent pas / format inconnu. */
export function lireDimensions(b: Uint8Array): Dimensions | null {
  if (b.length < 12) return null;
  let d: Dimensions | null = null;
  if (b[0] === 0x89 && ascii(b, 1, 3) === "PNG") d = lirePng(b);
  else if (b[0] === 0xff && b[1] === 0xd8) d = lireJpeg(b);
  else if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") d = lireWebp(b);
  else if (ascii(b, 0, 3) === "GIF") d = lireGif(b);
  else if (ascii(b, 4, 4) === "ftyp") d = lireAvif(b);
  if (!d || d.largeur <= 0 || d.hauteur <= 0) return null;
  return d;
}
