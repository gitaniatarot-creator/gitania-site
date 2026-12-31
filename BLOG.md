# Blog de Gitania: estructura trilingüe (ES / EN / FR)

**Regla:** toda entrada se publica completa en español, inglés y francés, con el mismo selector de idioma del sitio (ES · EN · FR). Nunca se publica una entrada solo en español ni se escribe “en español”, “in Spanish” o “en espagnol” en ningún enlace o texto.

Esto aplica a la rutina diaria del blog y a cualquier entrada manual.

## Cómo funciona

- Una sola URL por entrada: `blog/<slug>.html` (no hay URLs por idioma, así que no se usa `hreflang`).
- El idioma se guarda en `localStorage["gitania_lang"]`. Es la misma preferencia que usa todo el sitio, así que el idioma elegido en el inicio se mantiene en el blog y al revés.
- `assets/gitania-i18n.js` hace tres cosas:
  1. Muestra solo el bloque `[data-lang="<idioma>"]` y oculta los demás.
  2. Traduce los elementos con `data-t="clave"` (menú) usando `window.GITANIA_I18N.k`.
  3. Cambia `<title>` y la meta description con `GITANIA_I18N.title` y `GITANIA_I18N.desc`, y pinta los botones en `#langbar`.
- Sin JavaScript se ve el español: los bloques EN y FR llevan el atributo `hidden`.

## Archivo de la entrada (`blog/<slug>.html`)

Parte de `blog/_plantilla.html`, que ya trae la estructura:

```html
<article class="post" data-lang="es" lang="es"> … texto completo en español … </article>
<article class="post" data-lang="en" lang="en" hidden> … texto completo en inglés … </article>
<article class="post" data-lang="fr" lang="fr" hidden> … texto completo en francés … </article>
```

Cada `<article>` lleva su propia versión de: migas (Inicio/Home/Accueil), sección, H1, bajada, fecha, `alt` y pie de la imagen, cuerpo, bloque de lectura (CTA) con el aviso y la Línea de la Vida, fuentes y nota de traducciones. El pie de página también tiene tres `<span data-lang>`.

Al final del `<body>`:

```html
<script>window.GITANIA_I18N={"k":{…menú…},"js":{},"title":{"en":"… | Gitania","fr":"… | Gitania"},"desc":{"en":"…","fr":"…"}};</script>
<script src="../assets/gitania-i18n.js?v=2"></script>
```

En el `<head>`, el `<title>`, la description, `og:*`, `twitter:*` y el JSON-LD van en español (idioma principal). `inLanguage` es `["es", "en", "fr"]`, con `og:locale:alternate` `en_US` y `fr_FR`.

## Índice (`blog.html`)

Cada tarjeta nueva entre `<!-- POSTS:START -->` y `<!-- POSTS:END -->` usa claves `data-i18n`:

```html
<li class="post-card">
  <a href="blog/<slug>.html">
    <img class="post-thumb" src="assets/blog-thumbs/<slug>.webp" alt="" width="960" height="540" loading="lazy" decoding="async">
    <div class="post-card-body">
      <p class="post-meta" data-i18n="post.<id>.meta"><time datetime="AAAA-MM-DD">17 nov 2026</time> · Historia del tarot</p>
      <h2 data-i18n="post.<id>.title">Título en español</h2>
      <p class="post-excerpt" data-i18n="post.<id>.excerpt">Resumen en español</p>
      <p class="post-author">Tania Alemán Esquivel</p>
    </div>
  </a>
</li>
```

La cuadrícula del índice es simétrica: 3 columnas en escritorio, 2 en tableta y 1 en móvil. Toda la tarjeta, incluida la imagen, va dentro de un solo enlace a la entrada.

- **Imagen:** usa la ilustración principal aprobada de la figura `.post-figure` de esa misma entrada, recortada o convertida a 16:9 y guardada como `assets/blog-thumbs/<slug>.webp` (960 × 540 px). La ilustración debe ocupar toda la parte superior de la tarjeta y **no llevar texto ni título**, tampoco letras, números ni marcas. Si la ilustración contiene texto, recorta una zona sin texto o usa otra imagen sin texto de la misma entrada, y revisa el resultado antes de subir. **Nunca uses la imagen para redes (`assets/og/`, `og:image`)** ni el logotipo genérico para la tarjeta. Conserva `loading="lazy"` y `alt=""`: la imagen es decorativa dentro del enlace y el título traducido identifica la entrada.
- **Autoría:** conserva `Tania Alemán Esquivel` en ES, EN y FR, sin añadir otros nombres.
- Usa un extracto breve en los tres idiomas. Traduce solo la fecha y categoría, el título y el extracto; no pongas `data-i18n` en el enlace ni en `.post-card-body`, porque eso borraría la imagen o la autoría al cambiar de idioma.

Agrega las tres claves (`post.<id>.meta`, `.title`, `.excerpt`) en los tres bloques `es`, `en` y `fr` del objeto `STRINGS` de `blog.html`, junto a `"blog.empty"`. Si se enlaza la entrada desde el inicio (`index.html`), su texto también va en los tres idiomas.

## Reglas de traducción

- Fiel al español: mismos datos, mismas fuentes, mismas citas y mismo orden. No se agregan ni se quitan datos.
- Natural, no literal: inglés y francés idiomáticos. El francés tutea, igual que el sitio.
- Citas: si la fuente original está en inglés, en EN se usa la cita **textual del original**, y en ES y FR se traduce con la nota “(traducción propia)” / “(notre traduction)”. Nunca inventes una cita ni la “mejores”.
- Títulos de libros: se dejan en su idioma original. Si se traduce un título para explicarlo, va como “se traduce más o menos como…”.
- Marca: lectura simbólica para la reflexión, la introspección y el autoconocimiento / *symbolic reading for reflection, introspection and self-knowledge* / *lecture symbolique pour la réflexion, l’introspection et la connaissance de soi*. Nunca terapia, predicción, adivinación como servicio, ni promesas de sanar. Se dice “consultantes”.
- El precio de la Lectura Express es siempre **$444 MXN** (EN “Get my Express Reading · $444 MXN”, FR “Demander ma Lecture Express · 444 MXN”).

## Fuentes (regla de Gitania, 10 dic 2026)

- **Nunca usar Wikipedia como fuente.** Tampoco Wikimedia Commons, Wikisource ni Wikidata, ni en el texto, ni en la lista de fuentes, ni en el JSON-LD (`citation`), ni en los pies de figura o créditos de imagen. Hace que el trabajo parezca poco serio.
- Se prefieren fuentes con prestigio y experiencia:
  - revistas académicas con revisión por pares;
  - editoriales universitarias (Princeton UP, Oxford UP, Cambridge UP, etc.);
  - colecciones de museos, bibliotecas y archivos (Morgan Library, Beinecke, BnF/Gallica, British Museum, Library of Congress, etc.);
  - especialistas reconocidos (por ejemplo Michael Dummett, Ronald Decker, Thierry Depaulis, Stuart Kaplan);
  - enciclopedias con entradas firmadas (Britannica, Stanford Encyclopedia of Philosophy, Oxford Reference, Encyclopædia Universalis);
  - buenas fuentes en otros idiomas: francés, italiano, alemán, español.
- Solo se cita lo que se abrió y se leyó. Si no hay una fuente sólida para un dato, se suaviza o se quita. Nunca se inventan títulos, fechas ni citas.
- Textos antiguos de dominio público (Waite, Lévi, etc.): se enlaza a una edición con respaldo serio (sacred-texts, Internet Archive, Gallica), no a Wikisource.
- Imágenes de cartas: se enlaza a la institución que las guarda (museo, biblioteca) o al texto de la edición, no a Wikimedia Commons.
- Antes de subir: `grep -i "wikip\|wikim\|wikisource\|wikidata"` no debe encontrar nada en `blog/`, `blog.html`, `index.html` ni `sitemap.xml`.

## Tono y voz

- El sesgo de la marca es artístico. La voz de cada entrada es la de un texto de arte contemporáneo: evocativa, precisa, sensorial, reflexiva, guiada por la imagen. No es un tono académico-correctivo ni esotérico cursi.
- Los datos duros, las citas y las fuentes se mantienen intactos. Nunca se inventan. Un post no debe socavar la oferta de Gitania (lectura simbólica, oráculo sonoro Melomancia, joyas programadas, sincronía).
- Los mitos se presentan como tradiciones vivas, con valor artístico y simbólico. Se cierra abriendo el sentido, no cerrándolo: los documentos dicen de dónde vienen las cartas o las ideas, pero no agotan lo que ocurre cuando alguien las lee. Se deja margen al misterio.
- Se evitan títulos que desmienten o juzgan (por ejemplo «Por qué es un mito», «por qué no se sostiene»). Se prefieren formulaciones como «Lo que dicen los documentos».
- Si se menciona el nombre Gitania o la figura de la gitana, se honra como tradición artística y cultural viva (una imagen poderosa en el arte, la literatura y el cine), no como un desmentido de la marca.

## Estilo de las ilustraciones (aprobado por Gitania, 9 dic 2026)

Cada entrada lleva **una ilustración original de Gitania** en vertical 3:4 (formato de carta de tarot), en la figura `.post-figure`. Estilo: **collage retro**.

- **Collage retro de recortes fotográficos vintage** de mujeres de los años 40 y 50, con textura de papel y de foto antigua.
- **Mujeres en escala de grises**, y **una protagonista en carmesí** (vestido o figura en color).
- **Cartas de tarot en la escena.** La carta que sostiene la protagonista va **al estilo del Codex Seraphinianus**: una lámina enciclopédica imposible con un ser híbrido surrealista, en tinta fina y acuarela suave sobre marfil, con marco de oro. Ejemplo aprobado: **un corazón anatómico fusionado con un árbol y una llave** (un árbol nace de un corazón anatómico carmesí cuya parte inferior se vuelve una llave dorada ornamentada).
- **Elementos biológicos:** un cerebro, raíces neuronales doradas, corazones anatómicos.
- **Fondo del sitio:** azul petróleo oscuro con bokeh turquesa y estrellas.
- **Paleta:** petróleo, turquesa, oro, marfil, carmesí.
- **Narrativa:** parte de la idea del post. Por ejemplo, en «Trece frases para todos» las mujeres en gris sostienen hojas iguales y en blanco, y la protagonista en carmesí se aparta con una carta propia y única.

**Nunca:**

- Polillas, mariposas ni insectos.
- Texto dentro de la imagen (ni letras, ni escritura inventada en la carta).
- Personas reales.
- Ilustraciones planas o geométricas (círculos, formas vectoriales frías).

**Referencias:**

- Referencia principal: la escena aprobada para «Trece frases para todos» (corazón, árbol y llave en la carta): [`assets/cards/trece-frases-collage-gitania.webp`](assets/cards/trece-frases-collage-gitania.webp).
- Piezas propias de Gitania que son activos públicos del sitio: [`assets/sparks/la-estratega.webp`](assets/sparks/la-estratega.webp), [`assets/portals/blog.webp`](assets/portals/blog.webp) y [`assets/portals/vip.webp`](assets/portals/vip.webp).

**Archivos:**

- Ilustración del post: `assets/cards/<slug>-collage-gitania.webp`, webp optimizado (unos 90 KB), con `width` y `height` en proporción 3:4 (por ejemplo `280` y `373`).
- Imagen social: `assets/og/og-<slug>.jpg`, 1200×630, menos de 300 KB. El texto a la izquierda y la ilustración a la derecha. Actualiza también `og:image:alt`.
- Si cambia la ilustración, se actualizan también el `alt` y el pie de figura en ES, EN y FR.

## Ilustraciones reservadas (30 dic 2026)

- Antes de generar ilustraciones nuevas, revisa /workspace/gitania/blog-opciones/reservadas/INDICE.md.
- Mientras la imagen del abanico guardada el 30 dic 2026 (abanico-turquesa-cobre-mujer-lago-estrellado) siga sin usarse, elige un próximo tema con el que encaje de verdad y ofrécela sin cambios como una de las dos opciones para que Tania la apruebe. A Tania le encantó explícitamente, por lo que la precaución sobre el estilo asiático no se aplica a esta imagen. Una vez publicada, márcala como usada en INDICE.md.

## Pies de foto (regla de Gitania, 11 dic 2026)

- **Pie visible (`<figcaption>`) de una ilustración original de Gitania:** muy breve y poético, una sola frase corta y evocadora (unas 6 a 14 palabras), ligada al tema del post, que termina con la autoría: `Tania Alemán Esquivel`. Ejemplo: `Bajo el cielo de Percé, la estrella abre el espejo. Tania Alemán Esquivel`.
- Cada post lleva su propia frase, sin repetir frases de otros posts.
- **Nunca** descripciones literales de la escena, notas aclaratorias ni disclaimers («Una evocación nuestra, no una reproducción...», «Ilustración original de Gitania, 2026.»).
- Lo mismo en EN y FR, con la misma autoría sin traducir: `Tania Alemán Esquivel` (EN) y `Tania Alemán Esquivel` (FR).
- **Imágenes históricas o de archivo** (cartas antiguas, grabados, piezas de museo): pie igual de breve y limpio, solo con su crédito real (obra, autor o mazo, institución, dominio público). Nunca se atribuyen a Tania Alemán Esquivel ni a Gitania.
- **SEO:** el `alt` de la imagen y `og:image:alt` sí son descriptivos, naturales y con las palabras clave del post, y nombran la autoría: «Ilustración original de Tania Alemán Esquivel sobre [tema del post]: …» (EN: «Original illustration by Tania Alemán Esquivel on …»; FR : « Illustration originale de Tania Alemán Esquivel sur … »). Lo mismo en la línea de imagen de las fuentes: «Imagen: ilustración original de Tania Alemán Esquivel, 2026.» (EN: «Image: original illustration by Tania Alemán Esquivel, 2026.»; FR : « Image : illustration originale de Tania Alemán Esquivel, 2026. »), sin relleno artificial. En imágenes históricas, el `alt` describe la obra y su procedencia.
## Autoría del blog (regla actualizada por Tania, 31 dic 2026)

- **Autoría personal del blog:** los posts, los créditos de las ilustraciones originales y los datos de autor para Google se firman únicamente como **Tania Alemán Esquivel**, en español, inglés y francés, sin añadir otros nombres ni textos a la firma. La marca y el editor siguen siendo **Gitania**.
- **Tienda, configurador de joyería, botones, WhatsApp, encuestas, lecturas y marca comercial:** siguen 100 % como **Gitania**, sin nombre personal.
- **JSON-LD (BlogPosting)** de cada post: el autor es una persona, con nombre «Tania Alemán Esquivel», `alternateName` «Tania Alemán», tipo Person y url https://gitania.gold/; el editor sigue siendo la marca Gitania (Organization).
- Pies de ilustraciones originales: «Tania Alemán Esquivel» (ES), «Tania Alemán Esquivel» (EN), «Tania Alemán Esquivel» (FR). Textos alt, og:image:alt y línea de imagen en fuentes: «Ilustración original de Tania Alemán Esquivel» / «Original illustration by Tania Alemán Esquivel» / «Illustration originale de Tania Alemán Esquivel».
- Imágenes históricas o de archivo: conservan solo su crédito real.

- Antes de subir, revisa que ningún `<figcaption>` sea largo, descriptivo o lleve un disclaimer.

## Rayas largas (regla de Tania, 27 dic 2026)

- **Nunca** se usa la raya larga (el guion largo, carácter U+2014), bajo ninguna circunstancia. Tampoco sus formas escritas como entidad HTML (`&` + `mdash;`, `&#8212;`, `&#x2014;`) ni como escape (`\u2014`).
- Vale para todo el post en ES, EN y FR: títulos, texto, citas, títulos de fuentes, pies de foto, `alt`, meta, Open Graph, JSON-LD y comentarios HTML. También para `blog.html`, la portada y esta guía.
- En su lugar se usan comas, puntos, dos puntos o paréntesis, sin cambiar el sentido ni los datos. No se sustituye por una raya media ni por dos guiones seguidos.
- Los pies de ilustraciones originales terminan así: `frase. Tania Alemán Esquivel` (EN: `frase. Tania Alemán Esquivel`; FR: `frase. Tania Alemán Esquivel`).

## Lista de revisión antes de subir

1. `python3 -m http.server 8000` y abre la entrada. Cambia ES → EN → FR con los botones: solo debe verse un `<article>`, y deben cambiar el título de la pestaña, el H1 y el menú.
2. Revisa el índice `blog.html` en los tres idiomas, en escritorio y en móvil. La tarjeta nueva debe mostrar la imagen horizontal de su entrada, la fecha, el título, un extracto breve y «Tania Alemán Esquivel», y toda la tarjeta debe enlazar a la entrada.
3. `grep -i "in spanish\|en espagnol\|solo en español"` no debe encontrar nada. Revisa también que no quede ninguna raya larga (U+2014) ni sus entidades. Tampoco `grep -i "wikip\|wikim\|wikisource\|wikidata"`.
4. Revisa en móvil (390 px) y escritorio (1440 px).
5. Agrega la URL a `sitemap.xml` y sube con la cuenta de Gitania (`gitaniatarot-creator`).
