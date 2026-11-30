GATE: OPEN 5 (rounds used up)

Substanze House · Umbral · revisión del 30/11/2026

Tipo: software y portfolio personal. Paleta elegida por Antonio: azul casi negro #050D17, superficies #0D1C2A, blanco #F4F8FB y cian #37D8F3. El violeta #8272E8 queda en el arte elegido por el usuario. Georgia para marca y titulares, Inter para lectura y JetBrains Mono para información técnica. Hero con captura real de la aplicación sobre arte Umbral. Fondos oscuros uniformes y un momento marquee-row con pausa y variante estática móvil. Sin shaders ni escena 3D.

Voz: primera persona, técnica y directa; describe la arquitectura y distingue el desarrollo actual de la propuesta. No se inventan clientes, resultados, ahorro medido, retratos ni fechas. El nombre y los contactos proceden del usuario; Substanze House es un nombre ya existente, no acuñado en este trabajo. No hay stock ni material pendiente de un tercero: arte generado seleccionado por Antonio, SVG propios y capturas reales. No hay formulario ni dirección .example; los contactos abren email y teléfono. Canonical definitivo: https://substanze.ai.

Excepciones justificadas:
- no-visual: The section contains a large HTML architectural workflow diagram with connected model, workspace and output blocks. It is a genuine interactive visual; the checker only recognizes image mocks.
- no-visual: This is the portfolio closing section with the author's name as its typographic visual, the original vector brand mark and actual contact links. A stock portrait would invent an identity.
- copy-headings: The Spanish headings explicitly name the workspace (espacio) and the model (modelo externo/local). The English noun heuristic does not recognize these category nouns.
- phone-number: Antonio provided +34 619 60 54 71 and explicitly asked to publish it. This is his professional contact, not an invented number.
- container-edges: The wordmark starts after its portal symbol inside the logo. The combined logo begins on the content edge; its internal letters are not a page text column.

Hallazgos abiertos tras tres rondas (no se presenta como PASS):

- hole: an empty hole 636x324px inside the section (36% of the screen's height), with content above and below it
- container-edges: 1 text block starts on a left line at x 776, 712px from the container's left: text starts on the container's left, or on one split line (x 621, 732, 843) (SR-6)
- row-lines: a clipped carousel: 2 items cut at rest (SR-7)
- bleed-one-side: runs from x 929.9 out to the right viewport edge; the left side stays at 64
- edge-left: starts at x 776; the lines are 64 and the column starts

Avisos conservados del comprobador; no se han ocultado ni modificado sus reglas:

- overlap-text: lies over the text "TypeScript" (ul.mo-mq__track:nth-of-type(1) > li:nth-of-type(1)) (inside a held section or scroll scene, whose motion --quick does not check)
- cut-text: cut 29px at the left by the overflow of section#ingenieria > div.wrap.sz-wrap > div.sz-tools.mo-mq > div.mo-mq__rail (inside a held section or scroll scene, whose motion --quick does not check)
- cut-text: cut 10px at the right by the overflow of section#ingenieria > div.wrap.sz-wrap > div.sz-tools.mo-mq > div.mo-mq__rail (inside a held section or scroll scene, whose motion --quick does not check)
- button-styles: the selected tab "Software En desarrollo" is drawn as a filled square in #142b3c, a fill none of the page's buttons use (#37d8f3): it reads as one more button style
- copy-buttons: "Ver los espacios" does not start with a verb (book, buy, try, start, get, see...) (and 1 more like it: "Escribir a Antonio")
- copy-actions: the main action "Ver los espacios" does not read word for word the same in the closing section
- right-edge: its right edge stops 58px short of the content's right edge (1376px), which button#space-tab-2 reaches (and 1 more like it: "Trabajo específico Códig")
- section-gaps: 324px between these sections, +55% against the median 209px of gaps at a change of ground
- section-gaps: uneven space at the edge of a band: 56px outside its edge, 110px inside it (the space on either side of a change of ground reads as one gap only when the two match)
- nav-labels: "Contacto" opens a section headed "Hablemos de software e IA."
- copy-length: 3 sections over 90 words a screen outside the UI mocks ("Un espacio según lo que " 115, "Vídeo con elección de mo" 104, "Antonio Jose De Padua Pe" 103); 87 words a screen across the page (436 words in 5 screens): a tech page says it in about 80 or fewer
- nav-current: the nav stays on screen with 5 links to the page's sections, but never marks the one you are in (no link changes as the page scrolls)
- share-meta: the head lacks theme-color: a shared link shows no picture or title of its own
- container-edges: 1 text block starts on a left line at x 57, -7px from the container's left: text starts on the container's left, or on one split line (x 621, 732, 843) (it is in a scroll scene: told as a WARN) (SR-6)
- tap-size: a 193x37px tap target: under the 44px a phone needs
- tap-size: a 342x40px tap target: under the 44px a phone needs
- section-gaps: uneven space at the edge of a band: 95px outside its edge, 50px inside it (the space on either side of a change of ground reads as one gap only when the two match)
- section-gaps: uneven space at the edge of a band: 97px outside its edge, 58px inside it (the space on either side of a change of ground reads as one gap only when the two match)
- orphan: its last line holds only "IA."
Revisión visual: capturas finales a 1440, 1024, 820, 768 y 390 px. El cierre conserva espacio libre inferior y una firma de contacto con símbolo seguido de título; las observaciones sobre alineación y espacio se mantienen en el informe. La fila animada tiene su propio recorte. El chequeo de disposición conserva las advertencias sobre esa fila y el título del contacto. No se ha pasado la batería extendida de formularios y hover. No se han medido dispositivos físicos ni datos de rendimiento de visitantes reales.

Comprobaciones funcionales: TypeScript y producción estática correctos. 21 pruebas del portfolio correctas. Publicación final: https://1c5900c1.substanze.pages.dev, accesible en https://substanze.ai. Verificación de diez rutas y diecinueve enlaces internos, canonical, idioma, alias de voz, 404, sitemap y robots. API pública explícitamente desconectada; no se ha publicado el puente local ni claves. Contactos correctos y 21 recursos de portada comprobados, imagen social PNG y cabeceras de seguridad presentes. La fuente permanece en el repositorio privado.

La aplicación tiene 123 pruebas correctas y compilación de escritorio NSIS/MSI completada. Los instaladores se entregan preparados, sin ejecutarse automáticamente. El estudio REA local documenta la cobertura parcial de terceros; no se ha publicado su código.

Rendimiento local: 0 FAIL y 6 WARN en escritorio/móvil. Transferencia total 992,7 KiB / 957,3 KiB; CLS 0,000 en tres cargas por tamaño, sin tareas largas ni recursos rotos. Avisos por peso del JavaScript/CSS y resolución del arte mayor que su ancho visible. Son mediciones locales de CPU, no cifras de experiencia real en Internet. Informe detallado: identity-exploration/umbral-implementation/web-perf-final.json fuera de la publicación.
