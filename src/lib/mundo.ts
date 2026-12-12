// El mundo hecho de puntos, para el globo de la portada. Latinoamérica, donde operamos, va con
// más puntos; el resto del mundo, más espaciado. Se calcula una sola vez en la build y la página
// recibe longitud y latitud de cada punto.
import { geoBounds, geoContains } from "d3-geo";
import { feature } from "topojson-client";
import land110 from "world-atlas/land-110m.json";
import countries50 from "world-atlas/countries-50m.json";

const tierra = feature(land110 as any, (land110 as any).objects.land) as any;
const paises = (feature(countries50 as any, (countries50 as any).objects.countries) as any).features as any[];

// Países de Latinoamérica (código ISO numérico). Francia entra solo por la Guayana Francesa.
const LATAM = ["484", "320", "084", "340", "222", "558", "188", "591", "192", "214", "332", "388", "630",
  "032", "068", "076", "152", "170", "218", "328", "600", "604", "740", "858", "862", "250", "238"];
const latam = paises.filter((f) => LATAM.includes(f.id)).map((f) => ({ f, b: geoBounds(f), peru: f.id === "604", francia: f.id === "250" }));

function enLatam(lon: number, lat: number): 0 | 1 | 2 {
  if (lon > -30 || lon < -120 || lat > 33.5 || lat < -57) return 0;
  for (const { f, b, peru, francia } of latam) {
    if (francia && lon > -40) continue;
    const [[x0, y0], [x1, y1]] = b;
    if (lon < x0 || lon > x1 || lat < y0 || lat > y1) continue;
    if (geoContains(f, [lon, lat])) return peru ? 2 : 1;
  }
  return 0;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

// Formato plano: lon, lat, tipo (0 resto del mundo, 1 Latinoamérica, 2 Perú)
const puntos: number[] = [];

// Resto del mundo: retícula de igual área cada 2.3 grados
for (let lat = -58; lat <= 80; lat += 2.3) {
  const paso = 2.3 / Math.max(Math.cos((lat * Math.PI) / 180), 0.22);
  for (let lon = -180 + ((lat * 7) % paso); lon < 180; lon += paso) {
    if (enLatam(lon, lat)) continue;
    if (geoContains(tierra, [lon, lat])) puntos.push(r2(lon), r2(lat), 0);
  }
}
// Latinoamérica: retícula más fina, cada 0.9 grados
for (let lat = -56; lat <= 33; lat += 0.9) {
  const paso = 0.9 / Math.max(Math.cos((lat * Math.PI) / 180), 0.3);
  for (let lon = -118 + ((lat * 3) % paso); lon < -33; lon += paso) {
    const t = enLatam(lon, lat);
    if (t) puntos.push(r2(lon), r2(lat), t);
  }
}

type Texto = { titulo: string; lugar: string; datos: string };
export type Problema = Texto & { en: Texto; stack: string[]; lon: number; lat: number };

// Casos ambientales reales y públicos de Latinoamérica, sin cifras. La tarjeta no dice que
// Kipu360 haya trabajado en ellos: muestra qué datos se cruzan para seguir cada caso.
// El orden es el del recorrido automático, para que el globo no dé saltos largos.
export const problemas: Problema[] = [
  { titulo: "Derrame de petróleo en Ventanilla", en: { titulo: "Oil spill in Ventanilla", lugar: "Lima, Peru · 2022", datos: "Satellite, beach and sea monitoring" }, lugar: "Lima, Perú · 2022", datos: "Satélite, monitoreo de playas y del mar", stack: ["STAC", "COG", "GeoParquet"], lon: -77.14, lat: -11.9 },
  { titulo: "Retroceso del glaciar Pastoruri", en: { titulo: "Retreat of the Pastoruri glacier", lugar: "Áncash, Peru", datos: "Satellite imagery and studies" }, lugar: "Áncash, Perú", datos: "Imágenes satelitales y estudios", stack: ["STAC", "COG", "Iceberg"], lon: -77.21, lat: -9.92 },
  { titulo: "Derrame del Oleoducto Norperuano en Cuninico", en: { titulo: "North Peruvian Pipeline spill in Cuninico", lugar: "Loreto, Peru · 2022", datos: "Water monitoring, lab results and maps" }, lugar: "Loreto, Perú · 2022", datos: "Monitoreos de agua, laboratorio y mapas", stack: ["GeoParquet", "Iceberg", "PMTiles"], lon: -75.33, lat: -4.48 },
  { titulo: "Minería ilegal en La Pampa", en: { titulo: "Illegal mining in La Pampa", lugar: "Madre de Dios, Peru", datos: "Satellite, deforestation alerts and maps" }, lugar: "Madre de Dios, Perú", datos: "Satélite, alertas de deforestación y mapas", stack: ["COG", "STAC", "PMTiles"], lon: -69.97, lat: -12.96 },
  { titulo: "Incendios en la Chiquitanía", en: { titulo: "Wildfires in the Chiquitanía", lugar: "Santa Cruz, Bolivia · 2019", datos: "Fire hotspots and satellite" }, lugar: "Santa Cruz, Bolivia · 2019", datos: "Focos de calor y satélite", stack: ["STAC", "GeoParquet", "PMTiles"], lon: -60.9, lat: -16.6 },
  { titulo: "Rotura de la presa de relaves de Brumadinho", en: { titulo: "Brumadinho tailings dam collapse", lugar: "Minas Gerais, Brazil · 2019", datos: "Satellite, rivers and water monitoring" }, lugar: "Minas Gerais, Brasil · 2019", datos: "Satélite, ríos y monitoreos de agua", stack: ["COG", "GeoParquet", "Portolan"], lon: -44.12, lat: -20.12 },
  { titulo: "Crisis del sistema Cutzamala", en: { titulo: "Cutzamala water system crisis", lugar: "Valley of Mexico · 2024", datos: "Reservoirs, climate and consumption" }, lugar: "Valle de México · 2024", datos: "Embalses, clima y consumo", stack: ["GeoParquet", "Iceberg", "COG"], lon: -100.13, lat: 19.19 },
];

export const LOGOS: Record<string, string> = {
  STAC: "/brand/tech/stac.png",
  GeoParquet: "/brand/tech/apacheparquet.svg",
  COG: "/brand/tech/cog.png",
  PMTiles: "/brand/tech/pmtiles.svg",
  Iceberg: "/brand/tech/iceberg.png",
  Portolan: "/brand/tech/portolan.svg",
};

export { puntos };
