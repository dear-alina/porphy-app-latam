> Cada tarea termina con `npm run verify` en verde dentro de `tecnologia/app`. Mientras se trabaja se corren solo los
> tests de lo tocado, y la corrida completa va al final de cada pedido. Antes de maquetar una pantalla, se abre en el
> prototipo (las líneas están en `design.md`, Context).
> El orden sigue el plan: si hay que recortar, se recorta desde el final (secciones 10 y 11). La sección 0 va
> primero, después de la 1.1, porque necesita la misma APK.

## 0. Ajustes del alta y Perfil (specs `appearance`, `onboarding`, `profile` y `account`)

- [x] 0.1 Montar el `KeyboardProvider` en el `_layout.tsx` raíz, después de instalar las librerías en la 1.1. Verificar
  con la APK de desarrollo: el teclado abre la barra en la pantalla de acceso.
- [x] 0.2 Escribir `shared/ui/form.tsx` (decisión 16):
  - la barra «‹ › Listo» con nombres para TalkBack;
  - `returnKeyType` «next» o «done» y el paso de foco;
  - el desplazamiento al campo;
  - `advance(key)` para las píldoras y las listas.

  Pasar al `Form` el acceso, las cuatro pantallas del alta, los editores de Perfil y las hojas del registro
  (`bottom-sheet.tsx`, `condition-sheet.tsx`, `own-field-sheet.tsx` y `lesion-sheets.tsx`). Verificar con los
  escenarios de «Rellenar sin volver atrás» y de «De corrido hasta la fecha», con el doble de la librería en Jest.
- [x] 0.3 Cambiar `birth-date-field.tsx` a las casillas «Día», «Mes» y «Año» con `shared/domain/birth-date.ts`, y
  quitar `@react-native-community/datetimepicker` (decisión 17). Verificar con los escenarios de la fecha en
  `appearance`, el de «Menor de edad» y el de «Una fecha de menor de edad».
- [x] 0.4 Pasar Perfil a la tarjeta de «Sobre mí» y el acordeón, con `Accordion` en `shared/ui` y
  `profile/summaries.ts` (decisión 18). Verificar con los escenarios de «Cuatro paneles en orden».
- [x] 0.5 En «Mi salud», el año con «No recuerdo» arriba y la prueba en dos columnas. Cambiar «No lo recuerdo» por
  «No recuerdo» en el alta, en Perfil, en sus tests y en los comentarios, y el texto de las píldoras en una línea.
  Verificar con los escenarios «Igual que en el alta», «Las dos pruebas» y «No recuerda el año», y con el de «Con
  diagnóstico» del alta.
- [x] 0.6 Reordenar el final de «App y cuenta»: los grupos «Avisos» y «Copias» listos para las filas de S3, «Más
  opciones de la cuenta» y «Cerrar sesión» al final, sin «Sesión» ni la línea «Tus datos se quedan en la nube y en
  este celular.». Actualizar `account-panel.test.tsx`. Verificar con los escenarios de «Borrar la cuenta» y «Las filas
  nuevas en su grupo».
- [x] 0.7 Sumar `edge="end"` al botón de texto y usarlo en `panel.tsx`, en «Leer» y en «Cerrar sesión» de cada celular.
  Verificar con el escenario «Editar alineado con los datos» y mirándolo en la APK.
- [x] 0.8 Probar en el celular, en claro y en oscuro y con la letra al máximo:
  - el alta de corrido, con la fecha;
  - un editor de Perfil y una hoja del registro con el teclado;
  - el acordeón;
  - «Mi salud»;
  - el final de «App y cuenta»;
  - la alineación.

  Se marca solo cuando Alina confirma todas las pruebas.
- [x] 0.9 Hacer que las enfermedades del alta estén en la lista desde el primer ingreso: sembrarlas en
  `daily-log/use-conditions.ts`, la lista que comparten el registro y Perfil, y quitar la siembra de
  `use-log-screen.ts`. No sembrar si la lectura falló. Verificar con el escenario «La enfermedad del alta, sin abrir el
  registro», y con tests de que abrir las dos pestañas no duplica, de que una archivada sigue archivada y de que un
  error de lectura no escribe nada.
- [x] 0.10 Hacer «Sin añadir» más pequeño y suave que el dato, igual en las filas de todos los paneles y en «Otras
  enfermedades», con contraste de 4.5:1 en claro y en oscuro. Verificar con el escenario «Lo que falta se ve menos».
- [x] 0.11 Pasar el «Editar» de «Mi salud» y de «Para urgencias» a un botón de píldora con lápiz, en su mismo lugar al
  pie del panel y a la derecha, del ancho de su texto. Quitar el punto suelto al final de la línea de «Sobre mí» cuando
  el lugar baja de línea. Verificar con el escenario «Editar al pie del panel».
- [x] 0.12 Usar `advance` en los editores de Perfil: al elegir una píldora de una sola opción o un valor de una lista,
  la pantalla baja a la pregunta siguiente, como en el alta. Verificar con un test de «Sobre mí» y otro de «Mi salud».

## 1. Base: dependencias, contratos y contenido

- [x] 1.1 Instalar `expo-notifications`, `expo-print`, `expo-sharing`, `expo-mail-composer`, `expo-web-browser`,
  `expo-video`, `expo-application`, `react-native-android-widget`, `react-native-keyboard-controller`,
  `react-native-reanimated`, `expo-linear-gradient` y `fflate`, con `npx expo install`. Quitar `@react-native-community/datetimepicker` (0.3).
  - Sumar sus plugins a `app.config.ts`: el permiso de notificaciones, sin `SCHEDULE_EXACT_ALARM`, y los widgets de 2×2 y 4×2.
  - Compilar una APK de desarrollo con EAS y comprobar que arranca.
  - Verificar con `npx expo-doctor` y con el arranque de la APK.
- [x] 1.2 Escribir los contratos `LocalNotifications`, `Documents`, `Phone`, `Browser`, `RemoteConfig`, `AppInfo` y
  `WidgetBridge`, y la vista de vídeo. Cada uno con su adaptador y su doble en memoria (decisión 2).
  - Sumar a `shared/ui` las piezas del prototipo que repiten varias pantallas (decisión 20): `IconBox`,
    `GroupCard` (filas separadas por líneas, también la lista de accesos del Inicio), `SectionLabel` en versalitas, `TagChip` y `InfoBox` (lavanda e ámbar),
    con los íconos de `@expo/vector-icons` de la decisión 20.
  - Sumarlos a `Services`, a `services.tsx` y a `services.memory.ts`.
  - Verificar con tests de los dobles, y con que el linter rechaza importar un SDK nativo fuera de su adaptador.
- [x] 1.3 Ampliar el contenido sintético (decisión 12):
  - `CountryProfile.emergency` de Perú;
  - `LogField.pain`;
  - `typeInfo` (con `family`, `abbr`, `gene`, `summary` y `triggers` con su ícono), `videos`, `heminGuide`, `drugList`,
    `events` y `links`, escritos como el contenido definitivo, sin rótulos de muestra;
  - copiar del prototipo `porphy-point-curious.svg` y `porphy-point-happy-mirror.svg` a `assets/porphy/`;
  - Porphy en PNG para el widget, exportado de `porphy-point-happy-mirror.svg` (2×2) y `porphy-point-happy.svg` (4×2).

  Verificar con tests de `content-source.memory` en los nueve tipos y las dos familias: cada texto tiene `types` y
  `reviewedAt`, y la guía solo existe para los agudos.

## 2. Tarjeta de urgencias (spec `emergency-card`)

- [x] 2.1 Escribir `card-rows.ts`, la proyección pura de las filas (decisión 5):
  - «Aún no añadido» en las filas vacías;
  - la última hospitalización;
  - lo último registrado sin ánimo, notas ni periodo;
  - la última toma que no es «No lo tomé»;
  - la guía de la hemina solo en las agudas confirmadas.

  Verificar con tests de cada escenario de «Filas de la tarjeta» y «Guía de la hemina».
- [x] 2.2 Crear la pantalla `emergency-card` y su ViewModel, con la ruta de pila `src/app/emergency-card.tsx`, sin las
  pestañas, en el orden y con la estética de la tarjeta del prototipo (decisión 20): la tarjeta blanca primero (nombre,
  diagnóstico, aviso ámbar de fármacos, «Guía para urgencias» con su hoja, alergias y grupo destacados y las demás filas
  con el nombre arriba) y debajo los enlaces «Editar mis datos», «Descargar PDF» y «Enviar por correo». Las últimas tomas quedan vacías hasta la sección 5. Verificar con un test de pantalla sin conexión con `MemoryLocalDb`.
- [x] 2.3 Escribir el formulario de la primera vez con `EmergencyEditor` de `profile`, exportado por su `index.ts`:
  - «Guardar» y «Ver mi tarjeta igual», con `setupSkipped`;
  - «Completar mi tarjeta» mientras falten los datos.

  Usa el `Form` de la 0.2. Verificar con los dos escenarios de la spec.
- [x] 2.4 Escribir el dock fijo de ayuda con `Phone`: el botón de 56 dp que nombra a quién avisa («Llamar al 106 y avisar
  a Rosa», «… a Rosa y Luis», «… a tus 3 contactos» o «Llamar al 106»), la confirmación dentro del dock con el número
  grande y a quién le llega el mensaje, y los enlaces «Solo llamar al 106», uno por contacto y «Otros números», cada
  uno con su confirmación. Verificar con tests de que sin confirmar el doble no registra ninguna llamada ni mensaje, de
  que con confirmar registra `106` y los contactos, y del texto del botón con cero, uno, dos y tres contactos.
- [x] 2.5 Escribir «Compartir mi tarjeta»:
  - la vista previa;
  - el HTML del PDF desde `card-rows`;
  - «Descargar PDF» y «Enviar por correo» con `Documents`;
  - `mailSubject`.

  Verificar con tests de que el PDF y la vista previa tienen las mismas filas, y del asunto con y sin diagnóstico.
- [x] 2.6 Pasar el Inicio al de `renderHomeV2` (spec `home`, decisión 20): la fila «Tarjeta de urgencias» debajo de «Hoy»
  y arriba en crimson tras una crisis, con `LogField.pain`, `erVisit` y `hospitalStay`, y «Accesos rápidos» en una
  lista con `GroupCard`, en el orden fármaco, luz, Comunidad y Mi porfiria. Hacer que la fila de la hoja de guardado abra la tarjeta (spec `daily-log`). Verificar con
  los escenarios de «Tarjeta de urgencias en el Inicio», «Accesos rápidos» y «La tarjeta desde la hoja de guardado».
- [x] 2.7 Escribir el escenario de Porphy en «Hoy» (spec `home`, requisito «Porphy y el registro rápido»): el cielo de
  día o de noche por la hora del celular y el modo oscuro, el globo con «¿Registramos tu día?» o «Registrado hoy.», lo
  anotado y el total, los botones de cada estado sobre la loma, las tres poses, y el salto al registrar con Reanimated
  y `useReducedMotion`. Las reglas puras (escena, pose, botones y resumen) van en `home/stage.ts`. Verificar con tests
  de las reglas y con los escenarios «Marca sin síntomas», «Deshace», «Ya registró hoy» y «De noche».

## 3. Llevarme mi registro (spec `record-export`)

- [x] 3.1 Escribir `record-export/build.ts`, que arma `registro.csv` y `datos.json` desde los días, los campos propios,
  las lesiones, las enfermedades (también las archivadas) y los tratamientos con sus tomas. Usa nombres en español, sin
  códigos. Verificar con tests de los dos escenarios de «Qué lleva la exportación».
- [x] 3.2 Escribir el `.zip` con `fflate` y las fotos descifradas una por una. Sumar el aviso «Quien tenga el archivo
  puede leer todo tu registro.», el progreso, cancelar y compartir con `Documents`. Poner la fila «Llevarme mi registro»
  en el grupo «Copias» de «App y cuenta». Verificar con un test que abre el `.zip` y encuentra los tres elementos, y otro de que cancelar no
  deja archivo.

## 4. Consulta de fármacos (spec `drug-lookup`)

- [x] 4.1 Escribir `drugs/search.ts`, que busca sin tildes ni mayúsculas por principio activo y marca, y la regla de
  aceptación de las frases por versión de frases y de lista. Verificar con tests de búsqueda y de los dos escenarios de
  «Las tres frases».
- [x] 4.2 Crear la pantalla con la estética del prototipo (decisión 20): las tres frases en recuadros con casilla, «Qué
  significan las clases», «Ver la lista completa», «BUSCAR EN LA LISTA»; la búsqueda con el campo lavanda, la nota sin
  señal, el recuadro «i», la tarjeta del resultado teñida por clase, el recuadro ámbar y «No está en la lista…». Con
  la ruta `drugs.tsx` y el acceso del Inicio solo para los agudos. Verificar con tests de pantalla para
  AIP y EPP, y de que la búsqueda no llama a ningún servicio de red.

## 5. Cuidados (spec `care`)

- [x] 5.1 Escribir el modelo y la tienda de tratamientos y tomas en Firestore (decisión 6), y las reglas puras de
  `care/schedule.ts`: las tomas de un día, la próxima toma y los 30 días sin tomas, para las seis pautas. Verificar con
  tests de la tienda con `MemoryLocalDb` y de las reglas con «Varias veces al día», «Cada… 1 mes», «Ciertos días», «Por
  unos días», «Según necesidad» y «Continuo».
- [x] 5.2 Crear la pestaña «Cuidados» como la del prototipo (decisión 20): la nota, la cabecera con «N activos» y la
  píldora del próximo recordatorio, las tarjetas con chip de estado y sus filas, el orden por estado con «Ver N más»
  desde el sexto, los grupos por «Para» si hay otras enfermedades, el vacío y la franja de la toma de hoy, sin totales.
  Verificar con los escenarios de «Lista de tratamientos».
- [x] 5.3 Escribir la hoja «Añadir tratamiento» y la edición, como la del prototipo: a la vista el nombre, «Para»,
  «¿Cuándo lo tienes?» con las cuatro pautas de «Regularmente», «Última vez» y «Recordarme», y la dosis; plegado en
  «Más detalles», «Empecé el», la clase, la vía de una lista y las indicaciones. La dosis es cantidad y unidad de una
  lista. Incluye el estado solo al editar, el cambio con
  «Dejé el», y borrar con confirmación. La ficha muestra «Tomas» con «Ver todas». Usa el `Form` de la 0.2, `PillGroup` y la regla
  `shortName` de `limits.ts`. Verificar con los escenarios de «Añadir y editar un
  tratamiento».
- [x] 5.4 Anotar las tomas con la pregunta de su clase solo con «Recordarme» encendido, desde la ficha sin él, y «según
  necesidad» con la hora; cambiar o borrar la del día, y «¿Lo sigues tomando?», nunca en un «Continuo». Verificar con los escenarios de «Anotar una toma» y «¿Lo sigues tomando?».
- [x] 5.5 Sumar el bloque «Tratamientos de hoy» al registro con `useTodayDoses` (spec `daily-log`), las últimas tomas a
  la tarjeta, y a «Hoy» del Inicio el próximo tratamiento y la toma del día (spec `home`, «Saludo y tarjeta «Hoy»»). Verificar con los tres escenarios de «Tomas de hoy en el registro», con el de «Última toma» y con los de «Persona con
  AIP y un tratamiento», «El día de la toma» y «Persona con AIP».

## 6. Mis avisos (spec `notifications`)

- [x] 6.1 Escribir `notifications/plan.ts` (decisión 7): prioridades, máximo de 3 por día, 14 días programados y 7
  mostrados, y los textos sin nombres. Verificar con tests del escenario de cuatro avisos el mismo día y de cada texto.
- [x] 6.2 Escribir `reschedule()` con `LocalNotifications` y las llamadas al abrir la app, al volver a primer plano y
  desde `care`. Agregar la apertura de la pantalla al tocar un aviso. Verificar con tests del doble: apagar un tipo lo
  quita de lo programado.
- [x] 6.3 Crear la pantalla «Mis avisos»:
  - la tarjeta agrupada «Recordatorios» del prototipo, con 20 dp de margen y 16 dentro, y los interruptores con su
    subtítulo, sus valores iniciales y la hora del registro;
  - el permiso pedido en el primer uso, con «Abrir ajustes»;
  - la tarjeta resumen «Lo programado» y la lista por día de «Ver todo».

  Agregar la fila en el grupo «Avisos» de «App y cuenta». Verificar con los escenarios de «Mis avisos», «Permiso» y «Lo programado».
- [x] 6.4 Escribir los avisos sobre el registro: la tienda en `patients/{uid}/alerts`, la regla pura de días seguidos y
  `checkLogAlerts` al guardar el día. Agregar crear, apagar y borrar en «Mis avisos», con el `Form` de la 0.2. Verificar con los dos escenarios de
  «Avisos sobre mis registros».

## 7. Reglas de Firestore (spec `firestore-rules`)

- [x] 7.1 Escribir en `firestore.rules` las colecciones `event-signups`, `feedback`, `app-config` y `corrections`.
  Verificar con tests nuevos en `firestore.rules.test.js`, uno por escenario, en verde junto con los que ya existen.

## 8. Correcciones y actualización obligatoria (specs `notifications` y `app-update`)

- [x] 8.1 Escribir `RemoteConfig` sobre Firestore con la última copia en `KeyValue`, y `isUpdateRequired`. Agregar la
  pantalla `update-required` y la puerta en el `_layout.tsx` raíz. Verificar con los escenarios de «Actualización
  obligatoria», también sin conexión y sin copia guardada, y con el de «Sin reglas publicadas».
- [x] 8.2 Escribir `useFeature` y aplicarlo a los accesos, las filas y las rutas de vídeos, comunidad, widget y fármacos.
  Verificar con el escenario «Apaga la comunidad», y con un test de que una ruta apagada vuelve al Inicio.
- [x] 8.3 Escribir el aviso de corrección al abrir la app: el filtro por tipo o familia en el celular, y una sola vez por
  celular con `corrections.seen`. Verificar con los dos escenarios de «Aviso de corrección».

## 9. Mi porfiria (spec `my-porphyria`)

- [x] 9.1 Crear la pantalla con la cabecera del prototipo (familia, nombre, píldora de sigla y gen, descripción), los
  «Desencadenantes conocidos» con su ícono, y los textos del tipo o de la familia en tarjetas con su fuente, «Revisado
  el…», «Más en porphyria.lat» y la versión del contenido. Agregar el acceso del Inicio. Verificar con los escenarios de «Solo lo de su tipo» y «Fuente
  y fecha».
- [x] 9.2 Agregar los vídeos con la vista de `expo-video`, el aviso de conexión y el estado sin conexión. Agregar
  «Biblioteca» y «Especialistas» con `Browser`. El contenido lista los vídeos de cada tipo y de cada familia; hoy todos
  llevan la misma dirección. Verificar con los escenarios de «Vídeos del tipo» y con un test de que la
  dirección abierta no lleva datos de la persona.

## 10. Comunidad (spec `community`)

- [x] 10.1 Crear la pantalla «Comunidad» como la del prototipo: la cabecera con la píldora, los eventos que puede ver en
  tarjetas con su ícono de calendario y «APUNTARME», y la lista con íconos (especialista, biblioteca, opinar). Agregar
  el acceso del Inicio. Verificar con el
  escenario «Persona con AIP».
- [x] 10.2 Escribir «Apuntarme»:
  - la vista previa, y el tipo sin marcar en los grupos;
  - la inscripción en `event-signups`, que se envía al volver la conexión;
  - «Apuntado» y el aviso una hora antes;
  - el `.ics` neutro.

  Verificar con los tres escenarios de «Apuntarse con vista previa».
- [x] 10.3 Crear «Ayúdanos a mejorar la app» con la pantalla `Feedback` del prototipo, los chips en `PillGroup`, el texto con la regla `note` (500 y
  contador) dentro del `Form` de la 0.2, el tipo o la familia sin marcar y el envío sin `uid`. Verificar con el escenario «Envía sin su tipo».

## 11. Widget de Android (spec `log-widget`)

- [x] 11.1 Escribir los widgets de 2×2 y 4×2 con `react-native-android-widget`, con el aspecto del prototipo: la tarjeta
  crema, la cifra y «días registrados», Porphy (volteado en el 2×2) con su sombra y la franja amarilla con «✓ Registrado hoy» o «○ Registrar hoy», y
  «Entrar» sin sesión. Agregar `WidgetBridge.refresh()` al guardar o deshacer el día y al cerrar sesión, y
  la apertura del registro de hoy. Verificar con tests del estado que se manda al doble, y con el widget en el celular.

## 12. Prueba en el celular

- [x] 12.1 Desplegar las reglas a `porphyapp-latam` y crear `app-config/current` con todo encendido y sin versión
  mínima, cuando todo lo demás esté programado (decisión de Alina del 14-12). Verificar que las reglas publicadas son
  las del repo.
- [x] 12.2 Copiar el vídeo a `tecnologia/firebase/public/contenido/videos/`, fuera de git, y subirlo a Firebase Hosting.
  Verificar que la dirección responde sin sesión ni parámetros.
- [x] 12.3 Compilar la APK `preview` (la compila el flujo de EAS con el push a `main`) y probarla en un celular Android con la letra del sistema al máximo
  (EQ-05):
  - la tarjeta en modo avión, el botón con cancelar y confirmar, y el PDF y el correo;
  - la exportación;
  - un fármaco sin conexión;
  - un tratamiento con su recordatorio, que llega en modo avión;
  - un aviso sobre el registro;
  - una corrección y la actualización obligatoria, cambiando `app-config/current`;
  - Mi porfiria con el vídeo;
  - apuntarse a un evento y opinar;
  - el widget.

  Se marca solo cuando Alina confirma todas las pruebas.

## 13. Ajustes del 15-12 (prueba de la compilación de desarrollo)

- [x] 13.1 Centrar «Editar mis datos», «Descargar PDF» y «Enviar por correo» en la tarjeta, y en el editor de urgencias
  decir «+ Añadir contacto» sin contactos y «+ Añadir otro contacto» desde el primero.
- [x] 13.2 Dar a `app.config.ts` la dirección de `luz` cuando falta `PORPHY_SERVICES_URL` (decisión 21). Verificar con
  un test de la configuración.
- [x] 13.3 Escribir `freeDoseLimit` con la tabla de la decisión 21 y usarlo en «Tomé otra dosis» y en «Cambiar».
  Verificar con el escenario «Límite de una inyección» y un test por fila de la tabla.
- [x] 13.4 Mostrar en «Tratamientos de hoy» del registro una fila por tratamiento. Verificar con el escenario «Una fila
  por tratamiento».
- [x] 13.5 Alinear el nombre y el valor de los síntomas propios (escala y Sí/No) como las demás filas.
- [x] 13.6 Pegar la barra del teclado al teclado en Perfil (`toolbarOffset`).
- [x] 13.7 Ofrecer en la tarjeta «Añadir en Perfil ›» y «Cambiar en Perfil ›», que abren «Tu porfiria» editando
  (`/profile?edit=health`). Verificar con el escenario «Falta un dato».
- [x] 13.8 Cambiar los enlaces a porfiria.lat (biblioteca, especialistas, sitio, lista de fármacos y la página de cada
  tipo) y comprobar que cada uno responde. Verificar con el escenario «Ve la fuente».
- [x] 13.9 Nombrar a la filial «Porfirias Unidas Latinoamérica» en la fuente de los textos y en el acceso.
- [x] 13.10 Dejar fijo el rótulo de los campos con ejemplo, y 32 dp arriba en los pasos del alta.
- [x] 13.11 Dar a «Añadir» junto a un campo el alto del campo (56 dp, `Button size="field"`).
- [x] 13.12 Pegar la barra «Listo» al pie de las hojas: la hoja deja libres 42 dp, el alto real de la barra.
- [x] 13.13 Poner «Paso 1 de 2» bajo la barra de pasos del alta, con 16 dp hasta el título, y devolver a 16 el espacio
  de arriba.
- [x] 13.14 Dar a «Añadir» de la alergia el estilo de la píldora punteada «+ Añadir» (`AddPill size="field"`, 56 dp,
  deshabilitada sin texto).
- [x] 13.15 Usar en la barra de pestañas los íconos del prototipo y el mismo aire arriba que abajo.
- [x] 13.16 Abrir «App y cuenta» al entrar a Perfil.
- [x] 13.17 Escribir la hora de 1 a 12 con «a. m.»/«p. m.» y mostrarla así en toda la app.
- [x] 13.18 Invitar a poner el widget en el Inicio (una vez), en Perfil («Porphy en tu pantalla») y al guardar el primer
  día. Verificar con el escenario «Lo descubre en el Inicio».

