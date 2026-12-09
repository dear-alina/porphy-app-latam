## Context

- **Registro de hoy (`features/daily-log`):**
  - `LogScreen({ date })` recibe la fecha desde la ruta `src/app/(app)/log.tsx`, que siempre pasa `todayLocal()`;
  - `useDailyLog(date)` une el día guardado (`observeDoc`), el borrador por fecha en `KeyValue` (`draft.days.{fecha}`), el
    diario de escrituras y el estado del guardado de G2. Su `noSymptoms()` guarda al momento y lo usa también el Inicio,
    con `undoNoSymptoms()`;
  - `DailyEntry` tiene `symptoms` (`'none' | 'some' | null`), `values`, `mood`, `erVisit` y `hospitalStay`;
    `withValue` ya pone `symptoms: 'some'`;
  - `dayLevel` devuelve `none | clear | l0 | l1 | l2 | l3`, y `week-strip.tsx` pinta un solo punto con la fecha;
  - `observeLoggedCount` ya observa toda la colección `patients/{uid}/days`.
- **Campos:** `ContentSource.fieldsFor(type)` devuelve una lista plana (`scale | yes-no | text`). El contenido sintético
  tiene tres campos por familia que no siguen RF-16 («Horas al sol», «Notas»).
- **Campos propios:** `Profile.ownFields` se lee de `KeyValue` (`profile.ownFields`), pero nada lo escribe. No viajan a otro
  celular.
- **Perfil:** `useProfileState(uid)` da el `PatientProfile`, con `sex` (`female | male | undisclosed`).
- **Cambio de tipo (G3):** desde Perfil, `use-profile-screen.ts` guarda la nueva porfiria y llama a
  `createProfileStore(keyValue).setType(tipo)`; `useProfile()` vuelve a pintar a quien lo usa. La spec `home` promete que
  los días registrados no se borran.
- **Reglas de Firestore:** `patients/{uid}/{colección}/{doc}` ya acepta cualquier colección de la persona dueña. Los días
  piden `entryDate`, `updatedAt` y `deviceId`.
- **Prototipo:** el componente `LOG-V2` de `concept-narrative.html` (desde la línea ~11446): `TYPES` (campos, sugerencias,
  `skin`, `cal`), `renderWeek()` (53 páginas de 7 días que terminan hoy), `openMonth()`, `renderQuick()` (marcas),
  `renderMoods()`/`renderMind()`, `renderLight()`, `renderSymptoms()`, `openAddSymptom()`, `openMineSheet()` y los tonos del
  calendario (`--sev-1-tint` `#FFEAB4`/`#6B4E00`, `--sev-2-tint` `#FFD78A`/`#6B3D00` con borde `#A87400`, `--sev-3-tint`
  `#F8DCE1`/`#9C172D` con borde `#9C172D`).
- **Prototipo publicado:** `porphyria-navigator-final-upa.vercel.app/concept-narrative.html?flow=all` tiene el mismo HTML
  que la copia local `porphyria-navigator-vista-staging` (mismo SHA-256). Allí, `mountLogV2` (L11444) elige la familia
  del registro (`aip`, `hgen`, `vp`, `epp`, `cep`, `cgen`) y una variante (`adp`, `hcp`, `xlp`, `hep`, `pct`) que solo
  cambia los datos de ejemplo. Las lesiones están en `openLesionSheet` (L12676), `openLesionFollowUp` (L12325) y el visor
  `pnPhotoViewer` (L20888); las otras enfermedades en `renderConditions` (L12197); la hoja al guardar en L12508–12566.
  El mapa y el historial de lesiones cerradas viven en otra pantalla (Insights) y quedan fuera.
- **Otras enfermedades del alta:** `PatientProfile.otherConditions` es una lista de nombres que escribe el alta.
- **Cámara y archivos:** `expo-file-system` ya viene con `expo` y está en la APK; no hay módulo de cámara.
- **Depende de** `v1-navegacion-e-inicio`: las pestañas, `(app)/home.tsx` y el Inicio que usa `useDailyLog`.

## Goals / Non-Goals

**Goals:**
- Que el registro sea una sola pantalla que se abre al instante y sin red, también para días pasados (ADR-001).
- Que los campos de cada tipo vengan del contenido, no del código (RNF-17), con la forma de RF-16.
- Que los campos propios, las lesiones y las otras enfermedades sobrevivan a un cambio de celular sin un mecanismo de
  sincronización nuevo; las fotos, no (RF-47 queda para la copia en la nube de G5).
- Que la cámara sea la única pieza nativa nueva, detrás de un contrato con su doble.

**Non-Goals:**
- Cambiar el guardado, el diario de escrituras o los estados de la barra (`daily-log-sync`).
- Cambiar las reglas de Firestore.
- Subir fotos a la nube o mostrarlas fuera del registro.
- Una pantalla aparte para el calendario o para los campos propios.

## Decisions

1. **El día elegido vive en la pantalla, no en la ruta.**
   - `useLogScreen()` guarda `selected: LocalDate` (al abrir, `todayLocal(clock.now())`) y llama a `useDailyLog(selected)`.
   - La ruta `log.tsx` monta `<LogScreen />` sin fecha.
   - El borrador ya es por fecha, así que cambiar de día no pierde nada (spec «Cambia de día sin guardar»).
   - *Alternativa:* `log/[date].tsx`. Se descarta: cada cambio de día apilaría una pantalla y «Volver» recorrería días.
2. **El modelo del día crece sin romper lo guardado.**
   - `DailyEntry` suma `period: boolean`. `toEntry` lo lee con `?? false`, así que los días guardados antes siguen
     valiendo.
   - Urgencias y hospital siguen siendo dos booleanos (RF-14 los pide separados). La pantalla los hace excluyentes con
     `withErOrHospital(day, er, hospital)`, que ya existe.
   - Valores nuevos en `values`, sin campos nuevos en el documento:
     - el color de la orina, como un número de 0 a 19 (`4 × familia + tono`, como el prototipo);
     - una opción, como su código (`'lt5'`, `'direct'`);
     - el tiempo en la luz, como minutos (número).
   - Las reglas de Firestore no cambian: siguen pidiendo solo `entryDate`, `updatedAt` y `deviceId`.
3. **La respuesta a los síntomas es parte del borrador en el registro.**
   - `useDailyLog` suma `setSymptoms('none' | 'some')`, que edita el borrador como cualquier otro valor.
   - `noSymptoms()` y `undoNoSymptoms()` quedan iguales para el toque único del Inicio.
   - El botón «Sin síntomas» y el «Deshacer» de la pantalla actual se reemplazan por la pregunta.
4. **El contenido describe el registro de cada tipo.**
   - `ContentSource.fieldsFor(type)` se reemplaza por `logFor(type): TypeLog`:
     ```ts
     type TypeLog = {
       light: readonly LogField[] | null;   // null: el tipo no tiene «Luz de hoy»
       skin: readonly LogField[];           // vacío en las agudas
       symptoms: readonly LogField[];
       suggestions: readonly LogField[];
       mood: readonly LogField[];           // «Ansiedad»
       pain: { code: string; label: string } | null; // el campo del color del día
     };
     ```
   - `FieldKind` pasa a `scale | yes-no | pick | urine | minutes`. `pick` y `minutes` traen `options` (código y texto). Se
     quita `text`, que ya no usa ningún campo.
   - Los datos sintéticos de `platform/synthetic/content.ts` siguen la spec «Campos según el tipo», con códigos estables
     (`abdominal-pain`, `urine-color`, `fatigue`, `burn-intensity`, `warning-signs`, `skin-pain`, `light-minutes`,
     `light-protection`, `light-where`, `limb-pain`, `headache`, `itch`, `itch-burn`, `anxiety`).
   - *Alternativa:* dejar los campos en el código de la pantalla. Se descarta por RNF-17 y porque el paquete firmado
     (ADR-004) los mandará así.
5. **Los campos propios son documentos de la persona en Firestore.**
   - Colección `patients/{uid}/fields/{code}`, con `{ code, label, kind, block: 'symptoms' | 'mood', onlyDay:
     LocalDate | null, archived: boolean, createdAt: number }`.
   - `createOwnFieldStore(db, uid, now)` en `features/daily-log`: `observe`, `add`, `rename` y `archive`. Va por `LocalDb`,
     así que hereda la caché, el modo sin red y el interruptor de la copia en la nube: sin la copia, no sale del celular.
   - El código de un campo propio es `own-{createdAt}`. Una sugerencia elegida usa el código de la sugerencia, así que se
     reconoce como ya añadida.
   - `Profile.ownFields` y la clave `profile.ownFields` se quitan de `access-profile`: el registro ya no los lee de ahí.
   - *Alternativa:* un arreglo dentro de `patients/{uid}`. Se descarta: el documento del perfil lo escribe el alta, y dos
     celulares que añaden campos a la vez se pisarían el arreglo.
6. **Borrar con todo su historial.**
   - `dayStore.removeValueEverywhere(code)` toma una vez la colección de días (la primera instantánea de
     `observeCollection`, y se da de baja), y vuelve a guardar con `save()` cada día que tenía ese código. Después se
     borra el documento del campo.
   - Los borradores de otros días no se recorren: al guardar, `persist` quita de `values` solo los códigos que no son
     campo de ningún tipo (`allLogCodes()` del contenido) ni campo propio existente (archivados incluidos). Así, lo
     anotado con un tipo anterior se conserva al volver a guardar el día.
   - Funciona sin red: las escrituras quedan en la caché y suben con la copia activa.
7. **Una sola observación de la colección para el calendario y el historial.**
   - `useDaySummaries()` observa `patients/{uid}/days` y devuelve un mapa `fecha → { level, er, hospital, summary }`.
     Lo usan la tira, la hoja del mes y la línea del día elegido.
   - `fieldHistory(days, code)` es una regla pura: los días con valor, del más nuevo al más viejo.
   - `dayLevel(day, symptomCodes)` pasa a `none | clear | other | low | mid | high` y cuenta los síntomas anotados
     (opción H-a, 09-12-2026): un código cuenta si está en `symptomCodes` y su valor es una escala de 1 a 10, `true`, o
     un color u opción elegidos. `symptomCodes` es la piel y los síntomas de todos los tipos (`allLogCodes()` sin la luz
     ni el ánimo) más los síntomas propios, así que un día no cambia de color si la persona cambia de tipo. 1–2 es
     `low` («Pocos»), 3–4 `mid` («Algunos»), 5 o más `high` («Muchos»); «Sí, algunos» sin nada contado es `other`.
   - Un año son unos 365 documentos pequeños en la caché: se observa entero.
8. **La tira y el mes.**
   - `week-strip.tsx` es una `FlatList` horizontal con `pagingEnabled`, 53 páginas de siete días que terminan hoy,
     `getItemLayout` e `initialScrollIndex` en la última página. Las flechas llaman a `scrollToIndex`.
   - Cada día es un botón con `accessibilityLabel` («3 de diciembre, 3 síntomas, emergencia»).
   - `month-sheet.tsx` es una hoja inferior con la cuadrícula del mes, de domingo a sábado como el prototipo.
9. **Hojas y avisos en `shared/ui`.**
   - `BottomSheet`: un `Modal` con el aspecto de las hojas del prototipo (radio 16, título `sheet-title`, botones de 48 px).
     Lo usan el mes, «Añadir un síntoma» y la hoja del campo propio.
   - `Toast`: un aviso corto abajo, que además se anuncia con `AccessibilityInfo.announceForAccessibility`.
   - `theme.ts` cambia `l0`–`l3` y `clear` por los tonos del calendario del prototipo (`calLow`, `calMid`, `calHigh`, sus
     tintas y bordes, `calOther` y `calClear`) y suma los 20 colores de la orina con sus nombres en
     `shared/domain/urine.ts`.
   - Los íconos de urgencias (sirena) y hospital (H) se copian del prototipo como archivos SVG en `assets/icons/` y se
     muestran con `expo-image`, igual que Porphy. Así no entra `react-native-svg`, que es un módulo nativo y pediría una
     APK nueva.
10. **Las fechas en español salen de un solo lugar.**
    - `todayLabel` de `features/home/greeting.ts` y las nuevas etiquetas del registro («Miércoles 3 de diciembre», «3 de
      diciembre») pasan a `shared/domain/date-label.ts`, con los nombres de días y meses escritos en el código, sin
      depender de `Intl` en Hermes.
11. **Las pantallas importan solo su ViewModel.**
    - Las fechas de la tira y del mes salen de la regla pura `calendar.ts` (`pageOf`, `daysOfPage`, `monthOf`), y los
      textos de los valores y del historial salen de `field-view.ts`. `use-log-screen.ts` los reexporta junto con los
      tipos que dibujan las piezas, así que ningún `.tsx` importa `shared/domain` ni el modelo del día (regla 1 del
      linter).
    - Las hojas del mes, de «Añadir un síntoma» y del campo propio se vuelven a montar con una `key` cada vez que se
      abren, en lugar de reiniciar su estado dentro de un efecto.
    - La tira vuelve a montar su `FlatList` en la página del día elegido cuando esa página cambia (el mes, «Volver a
      hoy»); deslizar y las flechas solo mueven la página visible.
    - Los cuatro tonos de cada familia de la orina se llaman «claro», «medio», «intenso» y «muy intenso».
    - `calendar.ts` suma `dayHeading(date, today)`: lo de arriba del título («viernes · 4 dic» para hoy y ayer, el día
      de la semana para los demás, en mayúsculas por estilo) y el título («Hoy», «Ayer» o «20 nov»).
      La línea del día elegido debajo de la tira se quita, como en el prototipo; `daySummary` sigue dando el texto para
      el lector de pantalla.
13. **Lesiones.**
    - Colección `patients/{uid}/lesions/{id}` con `{ id, startDate, place, cause, signs, followUps: { fecha: { signs,
      compared } }, photos: [{ id, date }], closedDate, hours, deletedAt }`. `place` y `cause` pueden ser texto propio.
    - `createLesionStore(db, uid, now)`: `observe`, `add`, `followUp`, `addPhoto`, `removePhoto`, `close`, `remove`
      (pone `deletedAt`) y `restore`. A los 5 s sin «Deshacer», `purge` borra el documento y sus fotos.
    - Guardar una lesión o su seguimiento guarda el día elegido con `withLesionActivity(day)`: si la pregunta no tiene
      respuesta pasa a `'some'`; lo demás del día no cambia. Así el día cuenta como registrado y se lee «Otros síntomas».
    - `lesion-view.ts` (regla pura): «día N · desde 25 nov», el estado de la fila, «La última vez (2 dic): …» y el texto
      del cierre.
    - El contenido suma `TypeLog.lesion: { noun, newTitle, signs, causes } | null`, con las palabras de cada familia
      (RF-23) y `null` en las agudas. La sección «Piel» existe si hay campos de piel o lesión.
14. **Fotos.**
    - Contrato `platform/camera.ts`: `requestPermission()`, `capture(ref)` y `PhotoFiles` (`save(tempUri) → id`,
      `uriOf(id) | null`, `remove(id)`). El adaptador `camera.expo.ts` usa `CameraView` de `expo-camera` en una hoja de
      pantalla completa y copia la foto a `Paths.document/photos/{id}.jpg` con `expo-file-system`; nunca llama a la
      galería. El doble `camera.memory.ts` guarda ids en memoria para los tests.
    - Las fotos no van a Firestore ni a otra nube: la lesión solo guarda sus ids y fechas. Si `uriOf(id)` es `null`, la
      miniatura dice «Foto en otro celular».
    - El aviso de la primera foto se recuerda en `KeyValue` (`photos.noticeSeen`).
    - `expo-camera` entra con `npx expo install` y su plugin en `app.config.ts`, con el permiso «Para tomar fotos de tu
      piel dentro de la app. No van a tu galería.» y sin micrófono.
15. **Otras enfermedades.**
    - Colección `patients/{uid}/conditions/{id}` con `{ id, name, color, archived, createdAt }`. El id de una enfermedad
      del alta sale de su nombre normalizado (`cond-diabetes`), así que copiarla dos veces no la duplica.
    - `createConditionStore(db, uid, now)`: `observe`, `add` (o recuperar una archivada con el mismo nombre) y
      `seedFromProfile(names)`, que `useLogScreen` llama una vez al leer el perfil.
    - El día suma `conditions: Record<id, 'none' | 'some'>`. Los síntomas de una enfermedad son campos propios con
      `block: 'condition'` y `conditionId`.
    - `dayLevel` no los mira: un día con solo otra enfermedad queda sin color (RF-19). `isLogged` cuenta también una
      respuesta de otra enfermedad.
16. **Barra y hoja al guardar.**
    - Regla pura `save-progress.ts`: las respuestas (pregunta, ánimo, un valor, una marca o la luz), la meta (4 con
      síntomas, 2 sin ellos) y el texto del botón según el día, el estado y si hay cambios.
    - `SaveBar` suma el anillo y el texto; los estados de `daily-log-sync` quedan encima, sin cambios.
    - `reward-sheet.tsx`: «N días registrados» desde `observeLoggedCount`, la próxima insignia de `[15, 50, 100, 365]` y,
      con urgencias u hospital, la fila «Tarjeta de urgencias · Para quien te atienda», que en G6 abrirá la tarjeta; hasta
      entonces es una fila de texto, no un botón.
17. **Medidas de la tira**, copiadas del CSS de L11446: círculos de 30 px y número de 13 px, inicial de 12 px, flechas de
    16 px con `hitSlop` hasta 44 px, 2 px entre columnas, y el anillo del día elegido en posición absoluta (2 px de
    separación y 2 px de índigo), así que no cambia el tamaño del día.
18. **Notas y etiquetas de los campos propios.** El día suma `notes: Record<code, string>`. La hoja del campo propio
    muestra el control del día y la nota; la fila dice «Mío», «Solo hoy» o «Solo ese día». `normalizeDay` pone
    `conditions` y `notes` vacíos en los días guardados antes.
19. **Ajustes tras la prueba en el celular (09-12-2026, elegidos en el lienzo de propuestas).**
    - **Lesiones cerradas (A1):** `closedLesions(lesions)` en `lesion.ts` (no borradas, con `closedDate`, de la más
      nueva a la más vieja) y `closedSpan` («20 al 25 nov · 6 días»). `use-lesion-log.ts` suma el estado de la lista y de
      la lesión abierta en solo lectura; `ClosedLesionsSheet` y `ClosedLesionSheet` en `lesion-sheets.tsx` reusan
      `PhotoViewer`, `wordOf` y el borrado con «Deshacer».
    - **Fotos de la lesión nueva (B1):** las fotos pendientes se muestran con `camera.files.uriOf`; «×» llama a
      `camera.files.remove` y las saca de la lista.
    - **Botones al pie:** una fila con «Cancelar» y «Guardar», con `SheetButton` como en «Añadir un síntoma».
    - **Emergencia (D3):** `MarksBlock` pone ícono arriba y texto corto en dos columnas iguales. «Urgencias» pasa a
      «Emergencia» en la marca, la leyenda, la línea y lo que lee el lector de pantalla; «Tarjeta de urgencias» sigue
      igual, porque es el nombre de la tarjeta.
    - **Palabras (E):** los textos cambian en `synthetic/content.ts` y en las hojas; los códigos no cambian, así que lo
      guardado sigue valiendo.
    - **Android:** `borderStyle` no vuelve a `solid` solo al cambiar de estilo; `day-circle.tsx` lo pone explícito en
      cada nivel.
20. **Cambiar el tipo con qué hacer con lo anotado (spec `home`).**
    - `features/profile` suma la elección `keep | previous-type | all`, con «Conservar todo» marcada (la hoja en dos
      pasos está en la decisión 21).
    - `daily-log` exporta por su `index.ts` `useEraseRecords()`, que usa los stores que ya existen:
      - `previous-type`: `dayStore.removeValuesEverywhere(codes)`, que generaliza `removeValueEverywhere` a varios
        códigos. Los códigos salen de `logFor(anterior)` (luz, piel, síntomas y ánimo) menos los de `logFor(nuevo)`;
      - `all`: `dayStore.removeAll()` (cada día y su borrador en `KeyValue`), `lesionStore.removeAll()` con sus fotos
        (`camera.files.remove`) y `ownFieldStore.remove` de cada síntoma y sentimiento propio. Las otras enfermedades y
        los síntomas propios de ellas se quedan.
    - Primero se guarda el tipo y después se borra, así que una falla del borrado deja el tipo nuevo y lo anotado intacto.
      El aviso dice lo que pasó; si el borrado falla: «Tipo cambiado · no se pudo borrar lo anotado».
    - La confirmación pasa del estado de la pestaña a `useToast()`, así que al volver a Perfil no queda nada.
21. **Ajustes de la revisión del 09-12-2026 (lienzo: G, H-a e I2).**
    - **Botón del mes:** en `log-screen.tsx`, un `Pressable` de 44 × 44 con el ícono `calendar` y
      `accessibilityLabel="Ver el mes"`, sin texto.
    - **Color y leyenda (H-a, como lo editó Alina):** el nivel cuenta síntomas (decisión 7). `month-sheet.tsx` lleva el
      título «El color indica cuántos síntomas registraste» y las filas «Pocos», «Algunos», «Muchos», «Otros síntomas»,
      «Sin síntomas», «Emergencia» y «Hospital». `day-summary.ts` dice «3 síntomas» en lugar de «dolor 7 de 10». El
      requisito RF-19 de `docs/01-analisis-de-sistema/03-requisitos-funcionales.md` se actualiza para decir lo mismo.
    - **Hoja de Perfil (tablero «I2 · ajustado a Material 3» de Alina):** `use-profile-screen.ts` suma `step: 1 | 2`.
      - El paso 1 es la lista de radios en filas de 48 dp con el nombre completo, en una hoja casi completa, con
        «Cancelar» / «Continuar».
      - El paso 2 tiene el recuadro «Nuevo tipo» con el botón de texto «Cambiar», la pregunta, las tres opciones y
        «Atrás» / «Cambiar tipo». Con «Borrar todo y empezar de cero», la opción y el botón van en rojo y el botón dice
        «Borrar todo».
      - Ese botón abre un `Modal` con el diálogo de Material «¿Borrar todo?», con «Cancelar» y «Borrar todo» como
        botones de texto.
      - El fondo de la hoja no la cierra.
      - Se quitan los chips de `change-type.ts` (`shortLabel`) y sus estilos.
22. **«Periodo» según el alta.** `useLogScreen` lee `sex` con `useProfileState(session.uid())`. Mientras el perfil carga,
    «Periodo» no se muestra.

## Risks / Trade-offs

- [Borrar un campo con mucho historial hace muchas escrituras] → Son documentos pequeños y quedan en la caché. Se prueba con
  365 días en el doble de memoria.
- [Valores viejos con otro tipo, por ejemplo `fatigue` guardado como número] → Un valor que no coincide con el tipo del
  campo se muestra vacío y se reemplaza cuando la persona responde. Son datos de prueba de desarrollo.
- [Cambio de tipo con días ya anotados] → El color y la línea del día no dependen del tipo actual, y `persist` no
  quita valores de campos de otros tipos. Lo anotado con el tipo anterior no se muestra en los campos, pero sigue en
  el día y en el color.
- [53 páginas en la tira] → `FlatList` con `getItemLayout` y `windowSize` corto solo monta las páginas cercanas.
- [RF-19 habla de «un color y un número» por día] → Por D201 del prototipo, el círculo lleva la fecha y su tono; el número
  del dolor está en la línea del día elegido y en lo que lee el lector de pantalla.
- [APK nueva por `expo-camera`] → Es el único módulo nativo nuevo. Hasta instalarla, la OTA no puede llegar a esa APK:
  se compila la APK `preview` y se publica la OTA sobre ella.
- [Permiso de cámara negado] → La lesión se guarda sin foto y la app lo dice; se puede dar el permiso después.
- [Las fotos no viajan a otro celular] → Se avisa la primera vez y la miniatura dice «Foto en otro celular». La copia en
  la nube con consentimiento llega con RF-47.
- [Espacio de las fotos] → Se guardan en JPEG con calidad 0.7; borrar una lesión o una foto borra el archivo.
- [Borrar con «Deshacer»] → La lesión queda con `deletedAt` 5 s; si la app se cierra antes, `purge` corre al abrir el
  registro.
- [Borrar todo es irreversible] → La opción va en rojo, dice «No se puede deshacer.» y no viene marcada; el botón pasa a
  rojo con «Borrar todo» y un diálogo pide confirmarlo. Las otras enfermedades y los datos del perfil no se borran.
- [El color pasa del dolor a la cantidad de síntomas] → Cambia RF-19; se actualiza el requisito en `docs` en la misma
  tarea, para que la spec y los requisitos no se contradigan. Un día con mucho dolor en un solo campo sale «Pocos»: es lo
  que eligió Alina.
- [La tira y el mes con la letra del sistema al máximo (EQ-05)] → Los días se ajustan al ancho y se revisan en el celular
  con la letra al máximo antes de cerrar el grupo.

## Migration Plan

- APK nueva: `expo-camera` es nativo. Con permiso de Alina se compila la APK `preview` con EAS y se instala; después, el
  push publica la OTA del workflow `preview` sobre esa APK.
- Los días guardados siguen valiendo (`period` en `false`, `conditions` y `notes` vacíos). Los campos propios y las
  lesiones empiezan vacíos; las otras enfermedades del alta se copian a su colección la primera vez.
- Para volver atrás basta con publicar la OTA anterior: las colecciones `fields`, `lesions` y `conditions` quedan sin
  usar, y las fotos, en la carpeta de la app.
