# Brasil em Festa

Sitio web cultural y bilingüe (español / inglés) sobre los festivales populares de Brasil y la comida que se sirve en cada uno. Proyecto del curso **Programación Web (213025)** de la Universidad Nacional Abierta y a Distancia (UNAD), desarrollado por Sergio Andrés Algarra Mateus.

**Sitio publicado:** https://sergiomateus1711.github.io/brasil-em-festa/
**English version:** https://sergiomateus1711.github.io/brasil-em-festa/?lang=en

## Contenido

| Página | Qué muestra |
|---|---|
| `index.html` | Saludo según la hora y el idioma, calendario festivo, galería de imágenes y consejos de viaje |
| `festivales.html` | Seis festivales (Carnaval, Festas Juninas, Parintins, Bumba Meu Boi, Círio de Nazaré y Farroupilha con Oktoberfest) con filtro por región |
| `gastronomia.html` | Seis platos de fiesta y una tabla con el origen de cada ingrediente |
| `404.html` | Página de error bilingüe que devuelve al visitante al inicio |

## Tecnologías

- HTML5 semántico y CSS3 (mobile first, Flexbox, media queries 640 / 900 / 1200 px).
- JavaScript sin librerías: cambio de idioma, menú plegable, submenús, slider, saludo personalizado y filtro.
- Accesibilidad WCAG 2.2 AA: contraste, foco visible, navegación por teclado, `prefers-reduced-motion`.
- Fuentes e imágenes locales (WOFF2 y WebP responsivas), sin dependencias externas.

## Internacionalización

Cada texto traducible lleva dos atributos en el HTML (`data-es` y `data-en`) y `js/idioma.js` los aplica. El idioma se elige con los botones ES / EN, se recuerda en `localStorage` y también puede pedirse en la dirección con `?lang=en` o `?lang=es`. Cada página declara sus dos versiones con etiquetas `hreflang` y `sitemap.xml` repite esas alternativas para los buscadores. Los nombres propios en portugués se marcan con `lang="pt"` para que los lectores de pantalla los pronuncien correctamente.

## Estructura

```
brasil-em-festa/
├── index.html, festivales.html, gastronomia.html, 404.html
├── css/        estilos.css y fuentes.css
├── js/         idioma, menu, desplegable, slider, personalizacion, filtro
├── fonts/      tipografías WOFF2 (licencia SIL OFL)
├── images/     fotografías JPEG y WebP + CREDITOS.txt
├── robots.txt, sitemap.xml
└── .nojekyll   GitHub Pages publica los archivos tal como están
```

## Ver el sitio en local

Clonar el repositorio y abrir `index.html` en el navegador:

```bash
git clone https://github.com/sergiomateus1711/brasil-em-festa.git
```

## Publicación

El sitio se publica con **GitHub Pages** desde la rama `main`, carpeta raíz (`/`). Cada `git push` a `main` vuelve a desplegar el sitio automáticamente.

## Versiones

| Etiqueta | Fase del curso |
|---|---|
| `v2.0` | Construcción del sitio en HTML y CSS |
| `v3.0` | Accesibilidad y adaptabilidad |
| `v4.0` | Elementos dinámicos con JavaScript |
| `v5.0` | Publicación en GitHub Pages e internacionalización |

## Créditos

Las fotografías provienen de Unsplash; los autores están en `images/CREDITOS.txt`. Contenido con fines educativos.
