// Mapa de rutas del sitio en español e inglés. Cada página con par se lista aquí una sola vez;
// la cabecera, los botones y el selector de idioma salen de este mapa.
export type Idioma = "es" | "en";

export const RUTAS = {
  inicio: { es: "/", en: "/en/" },
  servicios: { es: "/servicios/", en: "/en/services/" },
  tecnologia: { es: "/tecnologia/", en: "/en/technology/" },
  nosotros: { es: "/nosotros/", en: "/en/about/" },
  docs: { es: "/docs/", en: "/en/docs/" },
  ingresar: { es: "/ingresar/", en: "/en/login/" },
  noEncontrada: { es: "/404/", en: "/en/not-found/" },
} as const;

export type Pagina = keyof typeof RUTAS;

export const idiomaDe = (ruta: string): Idioma => (ruta === "/en" || ruta.startsWith("/en/") ? "en" : "es");

const conBarra = (ruta: string) => (ruta.endsWith("/") ? ruta : `${ruta}/`);

/** La misma página en el otro idioma, o undefined si no tiene par (deck, one-pager). */
export function enOtroIdioma(ruta: string): string | undefined {
  const r = conBarra(ruta);
  const otro: Idioma = idiomaDe(r) === "en" ? "es" : "en";
  for (const par of Object.values(RUTAS)) {
    if (par.es === r || par.en === r) return par[otro];
  }
  return undefined;
}

export const MENU: Record<Idioma, [Pagina, string][]> = {
  es: [["servicios", "servicios"], ["tecnologia", "tecnología"], ["nosotros", "nosotros"], ["docs", "docs"]],
  en: [["servicios", "services"], ["tecnologia", "technology"], ["nosotros", "about"], ["docs", "docs"]],
};

/** Secciones que ya viven dentro del inicio: el menú lleva al ancla en vez de a otra página. */
export const ANCLAS: Partial<Record<Pagina, Record<Idioma, string>>> = {
  servicios: { es: "/#servicios", en: "/en/#services" },
  tecnologia: { es: "/#tecnologia", en: "/en/#technology" },
  nosotros: { es: "/#nosotros", en: "/en/#about" },
};
