# SPEC 01 — Iconografía y navegación inferior

> **Estado:** Aprobado\
> **Dependencias:** Ninguna\
> **Fecha:** 2026-12-04\
> **Objetivo:** Unificar la iconografía de Mis Garantías con iconos de contorno en la barra inferior, las acciones y los estados de toda la app.

## Alcance

- La barra inferior muestra tres pestañas con iconos y el botón circular de Nueva compra. Resumen usa un icono de panel, Compras usa una bolsa, Ajustes usa un engranaje y Nueva compra usa un signo más. El fondo de la pestaña activa identifica la selección en los temas claro y oscuro.
- Cada pestaña y el botón de Nueva compra tienen un nombre accesible en español. Las pestañas exponen su rol y su estado de selección. Los controles de solo icono tienen un área interactiva mínima de 48 × 48 unidades lógicas. En web, el foco por teclado es visible.
- Fuera de la barra, se reserva el icono solo para controles universales como Volver y Cerrar, el disparador de cámara existente y los botones para aumentar o reducir meses. Cada uno tiene un nombre accesible que describe su acción. Las acciones de negocio usan icono y texto visible. Los iconos que acompañan texto se excluyen del árbol de accesibilidad para evitar anuncios duplicados.
- El catálogo usa una cuadrícula de 24 × 24 y un grosor de contorno uniforme. Cada pantalla toma los colores de su tema. Un mismo símbolo conserva su significado al aparecer en distintas pantallas.

| Superficie              | Iconos previstos                                                                                                                                                                                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resumen                 | Escudo para dinero protegido, calendario para vencimientos, campana para avisos y flecha para «Ver todas». El estado vacío de próximos vencimientos usa un calendario junto a su mensaje.                                                                             |
| Compras                 | Lupa en el buscador y en el estado sin coincidencias, iconos de categoría y tienda en sus filtros y un icono de filtro en «Limpiar filtros». Cada fila muestra el icono de su categoría en el espacio de la abreviatura actual.                                       |
| Nueva compra            | Cerrar, cámara, galería, edición manual, adjunto, confirmación de datos detectados, aumentar o reducir meses y guardar. El selector de categoría muestra icono y nombre. En captura y galería se identifican el disparador, la salida y la acción de elegir una foto. |
| Detalle                 | Volver, eliminar, adjuntar recibo, exportar y compartir PDF. Las garantías muestran un icono junto a los textos Vigente, Por vencer, Vencida y Sin garantía. La extensión y los recordatorios tienen iconos de escudo y campana, respectivamente.                     |
| Ajustes                 | Iconos junto a Moneda, Tema, Garantía por defecto y la sección de avisos. Las acciones de crear un respaldo, restaurarlo y restaurar datos de ejemplo usan símbolos distinguibles y conservan sus etiquetas visibles.                                                 |
| Componentes compartidos | Cierre visible en los paneles modales y un icono de advertencia junto al mensaje de error de carga. Los indicadores de carga siguen indicando progreso.                                                                                                               |

### Fuera de alcance

- Nuevas rutas, secciones, flujos de negocio o cambios en el orden de las pestañas.
- Migraciones, cambios a los respaldos, procesamiento de recibos y diseño del PDF exportado.
- Rediseño de marca, icono de instalación, pantallas de ejemplo de Expo y prototipo en `app-prototipe/`.

## Modelo de datos

La especificación usa las categorías y los estados de garantía existentes. La correspondencia de categorías vive en presentación y usa `Category.id`. Tecnología (`technology`), Electrodomésticos (`appliances`), Hogar (`home`), Herramientas (`tools`) y Deportes (`sports`) usan, respectivamente, portátil, refrigerador, casa, llave inglesa y bicicleta. Otros (`other`), una categoría ausente o un identificador desconocido usan una caja genérica. El campo `Category.icon` sigue formando parte de los datos y respaldos existentes.

## Plan de implementación

1. Crear `src/shared/presentation/components/Icon.tsx` con un conjunto tipado de nombres y el renderizado SVG compartido. Aplicar los cuatro iconos de navegación en `src/shared/presentation/components/GuaranteeTabs.tsx` y conservar los destinos de Expo Router. Verificar las tres pestañas y la apertura de Nueva compra.
2. Ampliar `src/shared/presentation/components/guarantee-ui.tsx` para que `Action` y `Choices` acepten iconos opcionales. Incorporar un control compartido para acciones de solo icono con nombre accesible obligatorio y usarlo dentro de `src/shared/presentation/components/Sheet.tsx`. El botón dentro del panel es el único control «Cerrar» que se anuncia. El fondo permite cerrar por toque. Aplicar el icono de advertencia a `QueryFeedback`.
3. Crear `src/products/presentation/constants/category-icons.ts` para resolver los iconos por categoría. Integrar la correspondencia en `src/products/presentation/components/PurchaseRow.tsx` y comprobar la alternativa genérica con una categoría sin correspondencia.
4. Aplicar los iconos del buscador, filtros y estado sin coincidencias en `src/products/presentation/pages/PurchasesPage.tsx`. Usar el catálogo compartido en lugar de la lupa definida en esa pantalla.
5. Aplicar los iconos de cobertura, vencimiento, avisos, navegación al listado y estado vacío en `src/products/presentation/pages/SummaryPage.tsx`.
6. Incorporar los iconos de origen del recibo, formulario y selector de categoría en `src/products/presentation/pages/NewPurchasePage.tsx`. Aplicar los de cámara, salida y galería en `src/products/presentation/components/ReceiptCapture.tsx`.
7. Actualizar Volver, Eliminar, Adjuntar y Exportar en `src/products/presentation/pages/PurchaseDetailPage.tsx`. Aplicar el icono de compartir en `src/claims/presentation/components/ClaimDocumentSheet.tsx`.
8. Aplicar iconos de estado en `src/warranties/presentation/components/WarrantyBadge.tsx`. Aplicar los de extensión y avisos en `src/warranties/presentation/components/WarrantyTimeline.tsx`, `src/warranties/presentation/components/ExtendWarrantySheet.tsx` y `src/reminders/presentation/components/PurchaseReminders.tsx`.
9. Incorporar los iconos de preferencias, avisos y respaldos en `src/settings/presentation/pages/SettingsPage.tsx`, incluidas las confirmaciones de restauración.

## Criterios de aceptación

- [ ] En `/`, `/compras` y `/ajustes`, la barra inferior muestra tres pestañas de solo icono y un botón circular de solo icono. Al pulsarlos se abren los destinos correspondientes, incluido `/nueva-compra`, y se identifica la pestaña seleccionada.
- [ ] VoiceOver y TalkBack anuncian «Resumen», «Compras», «Ajustes» y «Nueva compra». Las pestañas anuncian su estado de selección y los controles de solo icono de los demás flujos anuncian su acción una sola vez. En web, los cuatro controles de la barra se alcanzan y activan con teclado y muestran foco visible.
- [ ] Los controles de solo icono tienen un área interactiva de al menos 48 × 48 unidades lógicas. En iOS, Android y web, los iconos se distinguen en ambos temas y las etiquetas de las acciones principales siguen siendo legibles al aumentar el tamaño del texto.
- [ ] Resumen, Compras, Nueva compra, Detalle y Ajustes muestran los iconos de la tabla. Guardar, adjuntar, eliminar, extender, exportar, compartir y restaurar conservan texto visible donde se ofrecen.
- [ ] La categoría de una compra usa el mismo icono en sus filas de Resumen y Compras, en el filtro y en el selector de registro. Las compras guardadas con abreviaturas anteriores se muestran con el icono correspondiente y una categoría desconocida usa la caja genérica.
- [ ] Una búsqueda sin coincidencias, un resumen sin vencimientos próximos y un error de carga muestran icono y mensaje. Los estados de garantía muestran su etiqueta junto al icono incluso cuando la diferencia de color resulta difícil de percibir.
- [ ] Se puede registrar una compra manualmente o con recibo, abrir su detalle, gestionar sus avisos y generar el PDF de reclamo mediante los controles actualizados. Crear o restaurar un respaldo siguen siendo operaciones accesibles desde Ajustes y las confirmaciones aparecen antes de eliminar o restaurar datos.
- [ ] `npm run lint` y `npm run typecheck` terminan con código de salida 0.

## Decisiones

- **Contorno en toda la app.** La revisión abarca las cinco pantallas activas y sus paneles. Se priorizan símbolos simples que puedan reconocerse en tamaños pequeños.
- **Texto según la acción.** Las pestañas, Nueva compra y los controles universales compactos usan nombres accesibles. Las acciones de negocio muestran su nombre también en pantalla para que su función pueda leerse antes de activarlas.
- **SVG compartido.** Reutilizar la dependencia instalada `react-native-svg` permite usar los mismos dibujos en iOS, Android y web. El catálogo se consume desde presentación. [Documentación de SVG para Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/svg/)
- **Categorías por identificador.** El identificador da una correspondencia estable aunque el nombre visible o la abreviatura procedan de un respaldo anterior.

## Riesgos identificados

| Riesgo                                                                                  | Mitigación                                                                                                                   |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Al quitar las etiquetas visibles, una pestaña puede ser más difícil de identificar.     | Usar símbolos distintos y revisar la barra en ambos temas, con el estado activo visible y los nombres accesibles en español. |
| Los iconos adicionales pueden comprimir filas, filtros o botones en pantallas angostas. | Verificar los flujos con texto ampliado y permitir que las etiquetas se ajusten dentro de sus controles.                     |
