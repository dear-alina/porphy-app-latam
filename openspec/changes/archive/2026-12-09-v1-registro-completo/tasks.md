## 1. Dominio y contenido

- [x] 1.1 `shared/domain/profile.ts`: `FieldKind` pasa a `scale | yes-no | pick | urine | minutes`, `LogField` suma `options`, se quita `text`, `OwnField` pasa a `{ code, label, kind, block, onlyDay, archived, createdAt }` y `Profile` deja de tener `ownFields`. Quitar `profile.ownFields` de `access-profile/profile-store.ts`. Verificar con `npm run verify` (los tests de `access-profile` siguen en verde).
- [x] 1.2 `shared/domain/urine.ts` (las cinco familias y sus cuatro tonos, con nombre y color, índice 0–19) y `shared/domain/date-label.ts` («Miércoles 3 de diciembre», «3 de diciembre», y `todayLabel` movido desde `features/home/greeting.ts`). Verificar con tests: índice 9 → «Ámbar oscuro · medio», y las etiquetas del 4-12-2026 (viernes) y del 3-12-2026.
- [x] 1.3 Contrato `ContentSource.logFor(type): TypeLog` en lugar de `fieldsFor`, y `platform/synthetic/content.ts` con los campos, la luz, el ánimo y las sugerencias de cada perfil según la spec «Campos según el tipo», «Luz de hoy» y «Añadir un síntoma». Actualizar `content-source.memory.ts`. Verificar con tests del doble para AIP, VP, EPP, PCT y las dos familias: los campos, `pain`, `light` (null en las agudas, con «¿Dónde fue la luz?» solo en EPP y XLP), las sugerencias y `allLogCodes()` (los códigos de todos los tipos).
- [x] 1.4 `daily-entry.ts`: `period` (con `?? false` al leer en `day-store.ts`), `withSymptoms`, `withPeriod` y `withErOrHospital` excluyente. `day-level.ts`: niveles `none | clear | other | low | mid | high`, con `PAIN_CODES` (el más alto de los tres). Regla pura `day-summary.ts` (la línea del día elegido y el texto para el lector de pantalla). Verificar con tests: dolor 0 → `other`, 2 → `low`, 5 → `mid`, 6 → `high`, sin respuesta → `none`, urgencias no cambia el nivel, «Intensidad del ardor» 3 → `mid` aunque la persona sea AIP, y «Dolor abdominal 7 de 10 · Urgencias».

## 2. Datos del registro

- [x] 2.1 `own-field-store.ts` sobre `LocalDb` (`patients/{uid}/fields/{code}`): `observe`, `add`, `rename` y `archive`, con el código `own-{createdAt}` o el de la sugerencia. Verificar con tests en `MemoryLocalDb`: el campo sigue al día siguiente, un campo de un solo día solo sale ese día, renombrar no cambia el código y archivar lo oculta de los días siguientes.
- [x] 2.2 `dayStore.removeValueEverywhere(code)` y el borrado del campo; `persist` quita de `values` los códigos que ya no existen. Verificar con un test en `MemoryLocalDb` con 365 días: ninguno conserva el valor, los demás valores no cambian, un borrador viejo con ese código se guarda sin él, y un día con «Dolor abdominal» guardado de nuevo después de pasar a EPP lo conserva.
- [x] 2.3 `use-day-summaries.ts` (mapa `fecha → { level, er, hospital, summary }` desde la colección de días) y la regla pura `field-history.ts`. Verificar con tests: el historial va del más nuevo al más viejo y omite los días sin valor.
- [x] 2.4 `useDailyLog`: `setSymptoms`, `setPeriod`, `setErOrHospital`, el diseño del día desde `logFor` y los campos propios (de síntomas y del ánimo, sin archivados ni los de otro día). `noSymptoms` y `undoNoSymptoms` sin cambios para el Inicio. Verificar con tests del ViewModel: «Sin síntomas» queda como borrador hasta «Guardar», cambiar de idea conserva los valores, cambiar el tipo en `ProfileStore` cambia los campos sin volver a montar, y el test del Inicio sigue en verde.

## 3. Componentes compartidos

- [x] 3.1 `shared/ui/bottom-sheet.tsx` y `shared/ui/toast.tsx` (que también se anuncia al lector de pantalla), copiando las hojas del prototipo. `theme.ts`: quitar `l0`–`l3` y `clear`, y sumar los tonos del calendario (`calLow`, `calMid`, `calHigh` con tinta y borde, `calOther` y `calClear`) copiados del CSS de `LOG-V2`. Íconos de urgencias y hospital en `assets/icons/` como SVG. Verificar con un test de pantalla de la hoja (abre, «Cancelar» cierra) y `npm run verify`.

## 4. Pantalla «Registro»

- [x] 4.1 `use-log-screen.ts` (día elegido, «Volver a hoy», «Periodo» según `sex`) y `log-screen.tsx` con los bloques en el orden de la spec, copiando `log` del prototipo. La ruta `(app)/log.tsx` monta `<LogScreen />` sin fecha. Verificar con tests de pantalla: AIP sin «Luz de hoy», EPP con ella, sexo masculino sin «Periodo» y título «Hoy».
- [x] 4.2 `week-strip.tsx`: 53 páginas de siete días que terminan hoy, flechas, el nivel y el ícono de cada día, la línea del día elegido y la etiqueta accesible. Verificar con tests: el 4-12-2026 la tira va del 28 de noviembre al 4 de diciembre, «Semana siguiente» está deshabilitado, tocar el 2 cambia el título, y la etiqueta dice «3 de diciembre, dolor 7 de 10, urgencias».
- [x] 4.3 `month-sheet.tsx`: mes, flechas con sus límites, leyenda, días futuros deshabilitados y «Cerrar». Verificar con tests: abrir noviembre desde diciembre y tocar el 12 elige «Jueves 12 de noviembre», y «Mes siguiente» está deshabilitado en el mes actual.
- [x] 4.4 Bloques de síntomas y luz: la pregunta, las secciones «Piel» y «Otros síntomas», los controles `scale`, `yes-no`, `pick`, `minutes` (con «Otro») y `urine` (familia y tono), y «Luz de hoy». Reemplaza `field-row.tsx`. Verificar con tests de pantalla que cubren los escenarios de «Pregunta por los síntomas», «Campos según el tipo» y «Luz de hoy».
- [x] 4.5 Bloques del ánimo y de las marcas: cinco caras, «Más» con «Ansiedad» y sentimientos propios, «Urgencias u hospital» con sus dos opciones y «Periodo». Verificar con tests de pantalla que cubren «Ánimo» y «Marcas del día».
- [x] 4.6 `add-symptom-sheet.tsx`: sugerencias, nombre, «Del 0 al 10» o «Sí o no», «Que salga todos los días», «Añadir» deshabilitado sin nombre y el aviso. Verificar con tests de pantalla que cubren «Añadir un síntoma» (VP con sugerencias, AIP sin ellas, solo para un día).
- [x] 4.7 `own-field-sheet.tsx`: «Cambiar nombre», cómo se anota, historial, «Quitar del registro diario» y «Borrar con todo su historial» con su confirmación. Verificar con tests de pantalla que cubren «Hoja del campo propio».
- [x] 4.8 Días pasados de punta a punta: registrar el 1 de diciembre, corregir el 2 y cambiar de día sin guardar, con el doble de `LocalDb`. Verificar con tests que cubren «Registrar y corregir días pasados» y que la barra de guardado sigue la spec `daily-log-sync`, y `npm run verify` en verde.

## 5. Ajustes al prototipo

- [x] 5.1 Encabezado y tira: `dayHeading` en `calendar.ts` («VIERNES · 4 DIC», «Hoy», «Ayer», «20 nov»), el orden del prototipo (encabezado sobre la tira) y sin la línea del día debajo; `week-strip.tsx` y `day-circle.tsx` con las medidas de la decisión 17. Verificar con tests: el 3 de diciembre dice «Ayer», el 2 dice «2 dic», la etiqueta accesible no cambia, y se compara en Chrome con el prototipo publicado.
- [x] 5.2 Ánimo sin «Más» y campos propios con «Mío», «Solo hoy» o «Solo ese día», «N/10» con «Nada» y «El peor», «Nota, quitar o borrar» en la fila abierta, y en la hoja el control del día con «Nota de hoy · opcional» (`notes` en `DailyEntry`, con `normalizeDay`). Verificar con tests de pantalla de «Ánimo», «Hoja del campo propio» (la nota se guarda con el día) y un día viejo sin `notes`.
- [x] 5.3 `save-progress.ts`, `SaveBar` con el anillo y los textos, y `reward-sheet.tsx` con los días registrados, las insignias y la fila de la tarjeta con urgencias u hospital. Verificar con tests: el botón deshabilitado sin respuestas, «Guardar hoy», «Guardar 2 dic», «Actualizar», 11 → «12 días registrados», 14 → la insignia de 15, urgencias → «Guardado. Cuídate hoy.», y los escenarios de `daily-log-sync` siguen en verde.

## 6. Lesiones de la piel

- [x] 6.1 Contenido: `TypeLog.lesion` con el nombre, las señales y las causas de cada familia (RF-23), y la sección «Piel» de VP y HCP solo con la lesión. Verificar con tests del doble para los once perfiles: EPP, XLP y la familia cutánea sin «Ampollas nuevas», las agudas con `lesion: null`.
- [x] 6.2 `lesion-store.ts` (decisión 13), `lesion-view.ts` y `withLesionActivity`. Verificar con tests en `MemoryLocalDb`: crear, seguir, comparar, cerrar (con horas el primer día), borrar con `deletedAt`, deshacer, `purge`, y el día queda registrado sin perder sus valores.
- [x] 6.3 `platform/camera.ts`, `camera.expo.ts` y `camera.memory.ts`; `npx expo install expo-camera` y su plugin en `app.config.ts` con el permiso en español. Verificar con `npx expo-doctor`, `npm run verify` y un test del doble (guardar, `uriOf`, borrar, sin permiso).
- [x] 6.4 Hoja «Lesión nueva», filas de lesiones abiertas y hoja de seguimiento con fotos, comparación, cierre y borrado con «Deshacer». Verificar con tests de pantalla de «Lesiones de la piel» y «Seguimiento y cierre de una lesión» (CEP, EPP con vidrio, VP, AIP sin lesiones).
- [x] 6.5 Visor de fotos y el aviso de la primera foto. Verificar con tests de pantalla de «Fotos dentro de la app»: «2 de 2» con la anterior al lado, borrar y deshacer, «Foto en otro celular» y sin permiso de cámara.

## 7. Otras enfermedades

- [x] 7.1 `condition-store.ts` (decisión 15), `conditions` en `DailyEntry`, `seedFromProfile`, campos propios con `block: 'condition'`, `isLogged` y `dayLevel`. Verificar con tests: la enfermedad del alta aparece una sola vez, recuperar una archivada, y un día con solo otra enfermedad queda sin color.
- [x] 7.2 Tarjetas de cada enfermedad, el rótulo «Mi porfiria» o «Porfiria (en estudio)», «Añadir un síntoma» de la enfermedad y la hoja «Añadir una enfermedad». Verificar con tests de pantalla de «Otras enfermedades en el registro».

## 8. Verificación por flujo

- [x] 8.1 Una matriz de tests de pantalla para AIP, ADP, VP, HCP, EPP, XLP, CEP, HEP, PCT y las dos familias sin diagnóstico: bloques y orden, campos, sugerencias, luz, lesiones y sus palabras, una lesión de punta a punta donde corresponde, otra enfermedad y la hoja al guardar. Comparar cada flujo en Chrome con el prototipo publicado. `npm run verify` en verde.

## 9. Prueba en el celular

- [x] 9.1 Con permiso de Alina, compilar la APK `preview` con EAS (por `expo-camera`) y publicar la OTA con su push. Probar en el celular con una cuenta aguda y una cutánea: registrar hoy y un día pasado, corregir un día desde el mes, crear un campo propio con nota, marcar urgencias y periodo, guardar en modo avión, ver la hoja al guardar, anotar una lesión con foto (que no aparezca en la galería), seguirla, cerrarla y borrar una foto, y añadir otra enfermedad. Revisar la tira, el mes y las hojas con la letra del sistema al máximo (EQ-05).

## 10. Ajustes tras la prueba en el celular

- [x] 10.1 `day-circle.tsx` con `borderStyle` explícito en cada nivel, y la fila «Cancelar» / «Guardar» al pie de las hojas de lesión. Verificar con un test del estilo de cada nivel y con la matriz.
- [x] 10.2 Marca «Emergencia» con el ícono arriba (D3) y los textos nuevos (E) en el contenido, las hojas, la leyenda y lo que lee el lector de pantalla. Verificar con la matriz `flows.test.tsx` y los tests de pantalla actualizados.
- [x] 10.3 Fotos de la lesión nueva como miniaturas con «×» y «+ Foto» (B1). Verificar con un test: quitar una foto antes de guardar borra su archivo y la lesión se guarda sin ella.
- [x] 10.4 Lesiones cerradas (A1): el enlace, la lista y la hoja de solo lectura con borrar y «Deshacer». Verificar con tests de pantalla de «Lesiones cerradas».

## 11. Cambiar el tipo desde Perfil (spec `home`)

- [x] 11.1 `dayStore.removeValuesEverywhere(codes)` y `dayStore.removeAll()`, y `useEraseRecords()` en `daily-log` (exportado por `index.ts`), con las lesiones y sus fotos. Verificar con tests en `MemoryLocalDb`: «Borrar solo lo del tipo anterior» de EPP a AIP quita «Cuánto ardor» y deja el ánimo y el campo propio; «Borrar todo» deja 0 días, ninguna lesión ni foto, y los campos propios y las otras enfermedades siguen.
- [x] 11.2 La hoja «Cambiar tu tipo» con «¿Qué hacemos con lo que ya anotaste?», sus tres opciones y «Confirmar», y el aviso que se va solo en lugar de la confirmación fija. Verificar con tests de pantalla de los escenarios de la spec `home` (`profile-screen.test.tsx`) y `npm run verify`.
- [x] 11.3 Con la OTA, probar en el celular las tres opciones al cambiar el tipo (con una cuenta de prueba para «Borrar todo»), que el aviso se vaya solo y que al volver a Perfil no quede ningún mensaje. Se marca cuando Alina lo confirme.

## 12. Ajustes de la revisión del 09-12-2026 (lienzo, con las ediciones de Alina)

- [x] 12.1 Botón del mes solo con el ícono y la etiqueta «Ver el mes»; los tests que tocan «Mes» pasan a «Ver el mes». Verificar con `log-screen.test.tsx`.
- [x] 12.2 El color del día cuenta síntomas (decisión 7): `dayLevel` y `day-summary.ts` («3 síntomas»), la leyenda con «El color indica cuántos síntomas registraste» y «Pocos», «Algunos», «Muchos», y RF-19 actualizado en `docs/01-analisis-de-sistema/03-requisitos-funcionales.md` (leyendo antes la «Guía de documentación»). Verificar con tests de `day-level`, `day-summary`, la leyenda y la matriz `flows.test.tsx`.
- [x] 12.3 La hoja «Cambiar tu tipo» en dos pasos del tablero «I2 · ajustado a Material 3»: lista de radios, «Continuar», «Nuevo tipo» con «Cambiar», las tres opciones con sus textos nuevos, «Cambiar tipo» que pasa a rojo y «Borrar todo», el diálogo «¿Borrar todo?» y el fondo que no cierra; se quitan los chips. Verificar con `profile-screen.test.tsx` (los escenarios de la spec `home`) y en Chrome a 360 × 720.
- [x] 12.4 «Borrar todo» quita también los síntomas y sentimientos propios (`useEraseRecords`). Verificar con `use-erase-records.test.tsx`: no quedan campos propios y las otras enfermedades siguen. Al final, un `npm run verify`.
- [x] 12.5 Con la OTA, revisar en el celular el botón del mes, el color y la leyenda, y la hoja de Perfil en dos pasos. Se marca cuando Alina lo confirme.
