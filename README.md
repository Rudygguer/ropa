# Ropa

App personal para combinar colores de ropa de hombre. Forma parte de **Mis apps** (https://rudygguer.github.io/).

## Qué hace

- Muñeco con prendas que se tocan: camisa, camiseta o las dos (camisa abierta o cerrada encima de la camiseta, y te dice cuál queda mejor), camisa de manga larga o corta, pantalón, chaqueta, buso o suéter, zapatos, cinturón, gorro y bufanda. Cada una con 28 colores de ropa o cualquier otro tono, y puede ser de un color, de dos colores o con manchas de hasta tres colores.
- Calificación con semáforo (✅ ⚠️ ❌) y explicación en palabras simples: colores llamativos, regla 60-30-10, contraste, zapatos y cinturón, ocasión (casual, trabajo, fiesta, formal) y colores cerca de la cara.
- Avatar (paso 1): tipo de cuerpo, estatura, tono de piel, subtono opcional ("No sé"), color de ojos, tipo y color de pelo, y tipo y color de barba. La ropa es el paso 2.
- "Tengo esto, ¿qué me pongo?": marcas en un muñeco una o varias prendas que tienes. Si combinan, propone outfits con todas; si no, explica por qué y da ideas para cada una por separado. Las ideas se ven de una en una en el muñeco, con flechas y números.
- Mis colores (paleta personal) y outfits guardados. Todo se guarda solo en el navegador.

## Comandos

```bash
npm install
npm run dev      # modo desarrollo
npm test         # pruebas del motor de colores
npm run build    # versión para publicar (carpeta dist/)
```

Se publica en GitHub Pages con `.github/workflows/deploy.yml` cada vez que se sube un cambio a `main`.

## Estructura

- `src/engine/outfit.js`: colores, prendas, perfil, reglas de calificación, sugerencias y paleta personal (pruebas en `src/engine/__tests__/`).
- `src/components/OutfitFigure.jsx`: el muñeco en SVG.
- `src/Ropa.jsx`: la página.
