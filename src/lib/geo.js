/**
 * Algorithme ray-casting : teste si un point [lng, lat] est à l'intérieur d'un anneau GeoJSON.
 * C'est le MÊME algorithme que celui embarqué dans le script Scriptable,
 * mais ici côté serveur SvelteKit. Le principe : on trace un rayon horizontal
 * depuis le point et on compte combien de fois il coupe les bords du polygone.
 * Nombre impair = dedans.
 */
function raycast(point, ring) {
  const [px, py] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Gère les géométries GeoJSON de type Polygon et MultiPolygon.
 * Retourne true si le point est dans le polygone (ou l'un des polygones).
 */
export function pointInGeoJSONFeature(point, feature) {
  const geom = feature.geometry;
  if (!geom) return false;

  if (geom.type === 'Polygon') {
    // Premier anneau = contour extérieur, les suivants = trous (on ignore les trous ici)
    return raycast(point, geom.coordinates[0]);
  }

  if (geom.type === 'MultiPolygon') {
    return geom.coordinates.some((poly) => raycast(point, poly[0]));
  }

  return false;
}

/**
 * Cherche la commune d'Île-de-France qui contient le point [lng, lat].
 * Retourne le feature GeoJSON trouvé, ou null.
 */
export function findCommune(lng, lat, geojson) {
  const point = [lng, lat];
  return geojson.features.find((f) => pointInGeoJSONFeature(point, f)) ?? null;
}
