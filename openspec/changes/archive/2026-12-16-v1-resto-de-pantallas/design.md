## Context

- **Lo que ya existe y se usa:**
  - `features/care` es una pantalla vacía montada en la pestaña `(app)/care.tsx`.
  - El Inicio (`features/home`, `use-home.ts`) ya lee el día de hoy con `useDailyLog` y la cuenta de días.
  - El perfil (`PatientProfile`, de G5) ya tiene `emergency`, `specialist`, `surgeries` y `otherConditions`.
    `features/profile` tiene `EmergencyEditor` y `useEmergencyEditor`, con las reglas de «Para urgencias».
  - El registro guarda `erVisit`, `hospitalStay`, `period`, `notes` y `values` por día en `patients/{uid}/days`. La
    última hospitalización ya se calcula en `use-last-hospital-stay.ts`.
  - Las otras enfermedades (`condition-store.ts`) y los campos propios (`own-field-store.ts`) viven en Firestore con su
    historial. Las fotos están en `camera.files`, cifradas con `photo-crypto.ts`.
  - `ContentSource` es sintético en memoria (`platform/synthetic/content.ts`) y da los campos por tipo, el país y los
    textos legales. `CountryProfile` no tiene números de emergencia.
  - Las reglas de Firestore ya aceptan cualquier subcolección de `patients/{uid}` salvo `days`, `devices` y `keys`, que
    tienen reglas propias. Fuera de `patients` no hay nada.
- **El prototipo** (`porphyria-navigator-vista-staging/concept-narrative.html`, copia servida en `localhost:3001`):
  - `er`, plantilla en L8164–8262:
    - `bindErCard` L13954 y `renderErContacts` L14204;
    - el formulario de la primera vez, `ER_SETUP_FORM` L14502 y `erSetupGate` L14543;
    - la guía de la hemina, `erGuidelinesFor` L14782;
    - la confirmación del botón, L23418–23476;
    - compartir, `openErExport` L16358 y su hoja en L23598.
  - `drugs-link`, plantilla en L10913–11016 y JS desde L21884: las tres frases y la búsqueda.
  - `treatments`, plantilla en L7211–7402:
    - las preguntas por clase, `TX_ASK` L18589;
    - `answerDose` L18681;
    - el menú de estado, `openTxMenu` L18736;
    - la hoja para añadir, `wireTxSheet` L19079.
  - `notify`, plantilla en L8407–8498: los interruptores, el máximo de 3 al día y lo programado.
  - `type`, plantilla en L7075–7145, y la tarjeta del vídeo en L24076.
  - `community`, plantilla en L7948–8050, con la vista previa `.cc-confirm`.
  - `feedback`, plantilla en L8501–8552.
  - `widget`, plantilla en L11160–11199.
  - La tarjeta en el Inicio tras una crisis: `renderHomeV2` L20331, en L20459–20472.
  - El prototipo no tiene avisos sobre los registros, aviso de corrección, actualización obligatoria ni exportación
    completa: esas pantallas se arman con los componentes de `shared/ui`, sin un modelo que copiar.
  - Lo de EE. UU. se omite: 911, la pantalla bloqueada, el pronóstico UV, «Research» y los adjuntos del PDF.
- **Depende de** `v1-perfil-y-cuenta` (G5), archivado el 11-12-2026. La spec `home` de este change modifica el
  requisito «Cuidados y Perfil mínimos» tal como queda después de G5.
- **Ajustes tras la prueba de G5** (lienzo «Ajustes del alta y Perfil · 11-12», elegidos por Alina el 11-12):
  - el alta obliga a tocar «atrás» para pasar de campo: ningún campo usa `returnKeyType="next"` y solo
    `bottom-sheet.tsx` usa `KeyboardAvoidingView`, y solo en iOS;
  - `birth-date-field.tsx` abre `DateTimePickerAndroid` en modo Material, que en oscuro pinta el borde y los botones
    en azul oscuro sobre gris (contraste de 1,4:1) y sale en inglés;
  - `health-panel.tsx:46` usa `PillChecks` sin `columns={2}`, y el alta sí lo usa (`your-porphyria-screen.tsx:121`);
  - «Editar» queda corrido por el relleno del botón de texto en `panel.tsx`.

## Goals / Non-Goals

**Goals:**
- Que la tarjeta, el botón de emergencia, la consulta de fármacos, los tratamientos y los recordatorios funcionen en modo
  avión (ADR-001).
- Que cada pieza nativa nueva quede detrás de un contrato en `platform/`, con su doble, para probar todo en Jest.
- Que el contenido nuevo (información por tipo, guía de la hemina, fármacos, vídeos, eventos y correcciones) venga del
  `ContentSource` o de Firestore, nunca escrito en las pantallas (RNF-17).
- Que el bloque A pueda entregarse solo, si hay que recortar.

**Non-Goals:**
- Endpoints nuevos en Cloud Run, FCM y correo saliente.
- El paquete firmado (ADR-004): el contenido sigue siendo sintético.
- iOS: lo nativo nuevo se configura y se prueba solo en Android; en iOS, el widget no existe y lo demás queda en modo de
  demostración.
- Cambiar el guardado del día ni la cuenta de días registrados.

## Decisions

1. **Una funcionalidad por bloque de la spec.**
   - Carpetas nuevas en `features/`: `emergency-card`, `record-export`, `drugs`, `notifications`, `app-update`,
     `widget`, `my-porphyria` y `community`.
   - `care` crece a la funcionalidad completa.
   - Las rutas nuevas van en `src/app/`, en el Stack raíz sobre las pestañas, como `light.tsx`: `emergency-card.tsx`,
     `drugs.tsx`, `my-porphyria.tsx`, `community.tsx`, `feedback.tsx`, `notifications.tsx`, `treatment/[id].tsx` y
     `update-required.tsx`.
   - Cada funcionalidad expone por su `index.ts` lo que usan las demás:
     - `care` da `useTodayDoses` al registro y `lastDoses` a la tarjeta;
     - `notifications` da `reschedule()` a `care` y `community`, y `checkLogAlerts(day)` al registro;
     - `app-update` da `useFeature(name)`.
   - *Alternativa:* una funcionalidad `emergency` con la tarjeta, la exportación y los fármacos juntos. Se descarta: son
     tres specs distintas y el linter vigila los límites por carpeta.
2. **Contratos nuevos en `platform/`, uno por cosa del celular.**

   | Contrato | Adaptador | Qué hace |
   |---|---|---|
   | `LocalNotifications` | `local-notifications.expo.ts` (`expo-notifications`) | permiso, programar con id, cancelar, listar lo programado, abrir al tocar |
   | `Documents` | `documents.expo.ts` (`expo-print`, `expo-sharing`, `expo-mail-composer`, `expo-file-system`) | HTML a PDF, compartir un archivo, abrir el correo con adjunto, escribir un `.zip` |
   | `Phone` | `phone.native.ts` (`Linking` de React Native) | abrir `tel:` y `sms:` con varios destinatarios |
   | `Browser` | `browser.expo.ts` (`expo-web-browser`) | abrir una dirección dentro de la app |
   | `RemoteConfig` | `remote-config.firestore.ts` | observar `app-config/current` y `corrections`, con la última copia en `KeyValue` |
   | `AppInfo` | `app-info.expo.ts` (`expo-application`) | versión instalada y si hay conexión |
   | `WidgetBridge` | `widget-bridge.android.ts` (`react-native-android-widget`) | pedir que el widget se vuelva a pintar con un estado `{ loggedToday, count, signedIn }` |

   El reproductor de vídeo es una vista nativa: `video.expo.tsx` (`expo-video`) con su doble `video.memory.tsx`, igual que
   la cámara. Todo entra en `Services` y en `services.memory.ts`.
   - *Alternativa:* llamar a `Linking` desde la pantalla, porque es de React Native. Se descarta: el botón de emergencia
     necesita un test que pruebe que sin confirmar no se abre nada, y eso pide un doble.
3. **El país trae sus números.** `CountryProfile` suma `emergency: { medical, others: [{ label, number }] }`; para Perú,
   `106`, y `116` «Bomberos» y `105` «Policía». El texto de la confirmación se arma con esos números, nunca escritos en
   el código (ADR-007, RF-27).
4. **El botón de emergencia abre; no llama ni envía solo.**
   - Con la confirmación, `Phone.call('106')` abre el marcador con el número listo, y `Phone.message(contactos, texto)`
     abre la app de mensajes con «Necesito ayuda. Te escribo desde PorphyApp.».
   - La app no pide `CALL_PHONE` ni `SEND_SMS`.
   - Primero se abre el mensaje y luego la llamada, para que la llamada quede en primer plano.
   - *Alternativa:* llamar directo con `CALL_PHONE`. Se descarta: suma un permiso sensible, Google Play lo revisa y
     RF-27 exige que la persona confirme.
   - No se envía la ubicación: la app solo tiene la ubicación aproximada (ADR-005).
5. **La tarjeta se arma con una proyección pura.**
   - `emergency-card/card-rows.ts` recibe el perfil, el último día con algo guardado, la última hospitalización, las
     últimas tomas y el contenido, y devuelve las filas.
   - La misma proyección pinta la pantalla, la vista previa, el HTML del PDF y el cuerpo del correo, así nunca difieren
     (RF-46).
   - «Lo último registrado» toma los síntomas del día (`values` de campos de síntoma y `conditions`), nunca `mood`,
     `notes` ni `period`.
   - El asunto lo decide `mailSubject(profile)`.
   - «Ver mi tarjeta igual» guarda `emergencyCard.setupSkipped` en `KeyValue`.
6. **Tratamientos en Firestore, como el resto del registro.**
   - Cada tratamiento va en `patients/{uid}/treatments/{id}` con `name`, `kind` (`medicine | procedure | other`),
     `dose` (`{ amount, unit }`, con `unit` de la lista cerrada `mg | mg_per_kg | mL | unit | tablet | capsule | puff |
     drop | application | other`, o `null`), `route` (`oral | intravenous | subcutaneous | intramuscular | topical |
     inhaled | other`, o `null` para «No sé»), `schedule` y `forCondition` (`null` es la porfiria, o el id de una
     enfermedad).
   - `schedule` sigue las pautas de la hoja del prototipo (`wireTxSheet`): `{ mode: 'times', times: ['09:00'] }`,
     `{ mode: 'every', every: 1, unit: 'months', lastTime }`, `{ mode: 'days', weekdays: [1, 4], times }`,
     `{ mode: 'course', from, to, times }`, `{ mode: 'as-needed' }` o `{ mode: 'ongoing' }`. Las cuatro primeras son
     «Regularmente» en la hoja.
   - También guarda `status`, `startedOn`, `stoppedOn`, `remind`, `instructions` y `askedStillTakingAt`.
   - La toma del día se pregunta solo con `remind` encendido (D187 del prototipo); `ongoing` no tiene tomas.
   - Las tomas van en `patients/{uid}/treatments/{id}/doses/{doseId}` con `date`, `time` (`HH:mm`), `slot` (la hora
     prevista o `null`) y `answer` (`yes | no`).
     - Para una pauta fija, el id es `{date}_{slot}`: responder dos veces cambia la misma toma.
     - Para una según necesidad, el id es aleatorio.
   - Las reglas actuales ya cubren estas subcolecciones.
   - Las reglas puras de `care/schedule.ts` calculan qué tomas tocan un día, la próxima y los 30 días sin tomas.
   - *Alternativa:* las tomas dentro del día (`days/{fecha}.doses`). Se descarta: obligaría a tocar el guardado del día y
     su regla, y una toma de las 23:59 anotada al día siguiente quedaría en otro documento.
7. **Los avisos son una sola planificación, pura y repetible.**
   - `notifications/plan.ts` recibe las preferencias, los tratamientos, las inscripciones, la hora del registro y `now`,
     y devuelve los avisos de los próximos 7 días.
   - El plan ordena por prioridad (tratamiento, evento, pregunta, registro) y corta en 3 por día.
   - `reschedule()` cancela todo lo programado por la app y vuelve a programar el plan.
   - Se llama al abrir la app, al cambiar un tratamiento, una inscripción o una preferencia, y al volver a primer plano.
   - Lo que muestra «Lo programado» es el mismo plan: lo que ve la persona coincide con lo que llega.
   - Las preferencias viven en `KeyValue` (`notifications.prefs`), por celular.
   - *Alternativa:* programar cada aviso al crear su tratamiento. Se descarta: el máximo diario se rompe con facilidad y
     lo programado se desordena al editar.
   - Límite conocido: el plan cubre 7 días. Si la app no se abre en una semana, los recordatorios se acaban. Se mitiga
     programando 14 días hacia adelante, aunque la lista muestre 7.
8. **Avisos sobre los registros, en el celular.**
   - Se guardan en `patients/{uid}/alerts/{id}` con `field`, `min` y `days`.
   - Al guardar un día, el registro llama a `checkLogAlerts`, que lee los días previos con `observeDoc` ya en caché y
     evalúa una regla pura de días seguidos.
   - Si se cumple y la racha no se avisó (`lastFiredStreakStart` en el aviso), dispara una notificación inmediata con el
     texto de la spec.
   - Nada se evalúa en el servidor (RF-21: solo lo que la persona pidió vigilar).
9. **Configuración remota y correcciones en Firestore, sin dependencia nueva.**
   - `app-config/current` tiene `minVersion`, `reason`, `installUrl` y `features: { videos, community, widget, drugs }`.
   - `corrections/{id}` tiene `types` (tipos y familias), `title`, `whatChanged`, `correctedAt` y `contentVersion`.
   - La app los lee con la sesión iniciada y guarda la última copia en `KeyValue`.
   - Los lee por la API REST de Firestore (`platform/team-db.http.ts`), con las mismas reglas, y no por el SDK: con la
     copia en la nube apagada, la red del SDK está cortada (EQ-02) y esa persona no recibiría la actualización
     obligatoria ni las correcciones. Encender esa red subiría sus datos sin permiso.
   - Las correcciones vistas se guardan en `KeyValue` (`corrections.seen`), nunca en el servidor (RF-42).
   - Los documentos se escriben desde la consola de Firebase o un script del equipo; la app no puede escribirlos.
   - *Alternativa:* Firebase Remote Config. Se descarta: suma un módulo nativo y otro servicio para dos documentos que
     Firestore ya cachea.
   - La puerta va en el `_layout.tsx` raíz: si `isUpdateRequired(installed, config)`, redirige a `update-required` antes
     de cualquier otra ruta.
10. **Lo que se envía fuera de la persona, por una cola propia.**
    - La inscripción va en `event-signups/{eventId}_{uid}`, con `uid` para que la regla impida inscribir a otra persona
      y para no duplicar.
    - La opinión va en `feedback/{id}`, sin `uid`.
    - Las dos van por la misma vía aparte de la decisión 9 (`TeamDb.create`), para que funcionen también con la copia
      apagada y sin tocar los datos de la persona. Sin conexión esperan en `KeyValue` y salen solas al volver.
    - Lo que ya se envió se recuerda en `KeyValue`, para mostrar «Apuntado» sin leer la colección, que es de solo
      escritura.
    - El `.ics` lo arma `community/ics.ts` con el título neutro «Encuentro UPA» y se comparte con `Documents`.
11. **Exportación en un `.zip` armado en JavaScript.**
    - `fflate` (JavaScript puro, sin módulo nativo) comprime `registro.csv`, `datos.json` y `fotos/`, que se descifran
      con la llave de la persona.
    - El archivo se escribe en la caché de la app y se comparte con `Documents.share`. Al terminar se borra de la caché.
    - Se arma por partes y se puede cancelar entre partes.
    - *Alternativa:* un PDF del registro. Se descarta: RF-28 pide llevarse todo, con las fotos, y un CSV y un JSON se
      vuelven a usar en otra herramienta.
12. **Contenido sintético nuevo.**
    - `ContentSource` suma:
      - `typeInfo(type)`: textos con `types`, `source`, `reviewedAt` y `version`;
      - `videos(type)`;
      - `heminGuide()`;
      - `drugList()`: `version`, `phrasesVersion`, clases con nombre y explicación, y entradas con principio activo y
        marcas;
      - `events()`, con `audience: 'all' | PorphyriaType | Family`;
      - `links()`: biblioteca (`https://www.porfiria.lat/porfiria`), especialistas (`https://www.porfiria.lat/app`), el sitio
        y `byType`, la página de cada tipo y familia («Más en porfiria.lat»). El dominio es `porfiria.lat`;
        `porphyria.lat` no existe.
    - El contenido es sintético, pero las pantallas no lo rotulan: se escribe y se muestra como el definitivo, para que
      UPA lo reemplace sin tocar la app. `typeInfo` suma `family`, `abbr`, `gene`, `summary` y `triggers` (cada uno con
      su ícono) para la cabecera de «Mi porfiria».
    - El vídeo se sirve desde Firebase Hosting (`porphyapp-latam.web.app/contenido/videos/`), sin parámetros.
      `videos(type)` devuelve los de ese tipo o familia. Hoy hay un solo archivo y todos los tipos lo listan (Alina,
      14-12). El archivo pesa 20 MB y es de terceros: queda fuera de git, en `tecnologia/firebase/public/contenido/videos/`.
    - Qué campos son de dolor: `LogField` suma `pain?: true` (dolor abdominal, dolor en la piel), para la tarjeta en el
      Inicio (CU-04 4b).
13. **Widget con `react-native-android-widget`.**
    - Dos tamaños, 2×2 y 4×2, dibujados con sus primitivas como el widget del prototipo: tarjeta crema, la cifra grande,
      Porphy en PNG (la librería no dibuja SVG; se exportan una vez `porphy-point-happy-mirror.svg` para el 2×2 y
      `porphy-point-happy.svg` para el 4×2) con su sombra, y la franja con la onda amarilla. Las medidas salen de `.pw-w`
      del prototipo: en el 2×2, Porphy mide la mitad del alto y queda a 8 % de la derecha y 19 % del pie.
    - Se vuelve a pintar al guardar o deshacer el día, al cerrar sesión, y con `updatePeriodMillis` de 30 minutos para
      cambiar de día.
    - Al tocarlo abre el registro de hoy por el esquema de la app, con la ruta `log`.
    - El estado vive en `KeyValue` (MMKV), que el manejador del widget lee sin Firestore. Lleva la fecha a la que se
      refiere (`day`): pasada la medianoche, el widget dice «Registrar hoy» sin abrir la app.
    - El manejador se registra en la entrada de la app (`index.ts`), porque Android puede abrir el JS solo para pintar
      el widget. Con el widget apagado en la configuración, dice solo «PorphyApp» y «Abrir».
    - *Alternativa:* un módulo Kotlin propio. Se descarta por el plazo; la librería ya trae su plugin de Expo.
14. **Lo apagable se pregunta en un solo lugar.** `useFeature('community')` y los demás nombres leen la configuración.
    Los accesos del Inicio, las filas y las rutas consultan `useFeature`. Si la ruta está apagada, vuelve al Inicio.
15. **Textos.** Todos los textos visibles de las specs se copian tal cual. Las pantallas no explican de más (regla de
    textos simples), y ningún texto interpreta, diagnostica ni recomienda (RNF-07).
    - Con G5 ya archivado, las piezas comunes se nombran y se usan tal como quedaron:
      - toda opción que se elige es `PillGroup` (decisión 15 de G5): la clase y la pauta del tratamiento, el estado, los
        chips de la opinión y los del aviso sobre el registro;
      - lo opcional lleva la prop `optional` (decisión 27);
      - el espacio sale de `space.*` del tema (decisiones 17 y 28);
      - cada campo usa su regla de `shared/domain/limits.ts` (decisión 20). El nombre del tratamiento es `shortName`
        (40), la cantidad de la dosis es un número con decimales, la unidad y la vía salen de listas cerradas (decisión 6) y
        la opinión es `note` (500, con contador);
      - los avisos de S3 usan los tres niveles de G5 (decisión 16):
        - «Necesita conexión.» es una ayuda (`Hint`); las pantallas no llevan rótulos de contenido de muestra;
        - sin conexión en el vídeo, sin permiso de notificaciones y la exportación cancelada son problemas (`Banner`).
    - La tarjeta conserva «Aún no añadido» (RF-29), aunque Perfil diga «Sin añadir»: la tarjeta la lee otra persona y el
      requisito fija el texto.
    - El botón de emergencia y los mensajes usan el número E.164 que guarda `PhoneField` (decisión 18 de G5), sin
      volver a darle formato.

### Bloque 0 · Ajustes del alta y Perfil

16. **Un `Form` común con `react-native-keyboard-controller`.**
    - El `KeyboardProvider` va en el `_layout.tsx` raíz.
    - `shared/ui/form.tsx` envuelve `KeyboardAwareScrollView` y `KeyboardToolbar`:
      - la barra con «‹», «›» y «Listo», con textos y nombres para TalkBack en español;
      - cada `TextField` dentro de un `Form` recibe `returnKeyType` «next», o «done» si es el último, y al enviar
        llama a `KeyboardController.setFocusTo('next')`.
    - Para lo que no es teclado, `Form` expone `advance(key)`, que reutiliza `useFieldJump`: al elegir una píldora de
      una sola opción o un valor de lista, baja a la pregunta siguiente y, si es un campo, le da el foco.
    - `bottom-sheet.tsx` deja su `KeyboardAvoidingView` solo de iOS y usa el `Form`.
    - Pantallas que pasan al `Form`:
      - el acceso;
      - las cuatro del alta;
      - los editores de «Sobre mí», «Mi salud» y «Para urgencias»;
      - las hojas del registro (`condition-sheet.tsx`, `own-field-sheet.tsx`, `lesion-sheets.tsx`);
      - los formularios de S3 (2.3, 5.3, 6.4 y 10.3).
    - La librería pide `react-native-reanimated`. `babel.config` y Jest ya nombran su plugin, pero el paquete no está
      instalado. Las dos son nativas y van en la tarea 1.1, en la misma APK nueva.
    - *Alternativa:* `returnKeyType` y una cadena de `ref` propia, sin librería. Llega por OTA, pero sin la barra, con
      un desplazamiento menos fino y otra cadena que mantener en cada pantalla. Alina eligió la librería.
17. **La fecha de nacimiento en casillas.**
    - `shared/ui/birth-date-field.tsx` deja `DateTimePickerAndroid` y pasa a tres `TextField` de números: «Día» (2),
      «Mes» (2) y «Año» (4, más ancho).
    - Al llenar una casilla, el foco pasa a la siguiente. Borrar en una casilla vacía vuelve a la anterior.
    - Una regla pura, `shared/domain/birth-date.ts`, arma la fecha, dice «Esa fecha no existe.» y deja la edad
      mínima a la regla que ya existe.
    - Debajo se lee la fecha en palabras con los meses en español, sin depender del idioma del sistema.
    - Colores y contraste salen del tema, como en todo campo. Se arregla así el diálogo nativo en inglés y en azul oscuro
      sobre gris.
    - Solo `birth-date-field.tsx` usa `@react-native-community/datetimepicker`, así que se quita en la tarea 0.3 y
      entra en la misma APK nueva.
    - *Alternativa:* el selector nativo con un plugin de tema para modo oscuro y el idioma español. Descartado por
      Alina: un toque más y distinto entre Android e iOS.
18. **Perfil en acordeón.**
    - `profile-screen.tsx` muestra «Sobre mí» como tarjeta de identidad (`identity-card.tsx`) y los otros tres como
      `Accordion` de `shared/ui`: una fila de 48 dp o más, con título, resumen y flecha, y `accessibilityState.expanded`.
    - El ViewModel guarda `open: 'health' | 'emergency' | 'account' | null`, que empieza en `null` al enfocar la
      pestaña. La regla de un panel en edición a la vez sigue igual y bloquea abrir otro.
    - Los resúmenes salen de funciones puras en `profile/summaries.ts`, con tests de que no muestran nombres de
      alergias, de contactos ni del especialista.
    - *Alternativas:* filas que abren su pantalla o pestañas segmentadas. Alina eligió el acordeón.
19. **Detalles de Perfil.**
    - En «Mi salud», `PillChecks` pasa `columns={2}`, como en el alta, y el año va antes de la prueba.
    - «No lo recuerdo» pasa a «No recuerdo» en el código, los tests y las specs. El texto de toda píldora va con
      `numberOfLines={1}`.
    - «App y cuenta» termina con «Más opciones de la cuenta» y luego «Cerrar sesión», sin `Group`: un divisor y
      `space.section` (24 dp) entre los dos.
      - Reemplaza la separación de 40 dp de la decisión 25 de G5. El título «Sesión» y la línea «Tus datos se quedan en
        la nube y en este celular.» salen de `account-panel.tsx`, de su test y de la spec `account`.
      - «Borrar mi cuenta» sigue escondida y con confirmación.
    - La línea del alta «Tus datos se quedan solo en este celular.» es otra frase. Se deja hasta que Alina diga si sale
      también.
    - **Alineación:** el `Button` de texto suma `edge="end"`: un margen derecho negativo igual a su relleno, así la
      palabra termina donde terminan los valores y el área de toque sigue en 48 dp. Se usa en la cabecera del `Panel`,
      en «Leer» y en «Cerrar sesión» de cada celular.

19b. **Ajustes tras la prueba del 14-12.**
    - Las enfermedades del alta se siembran en `useConditions`, la lista que comparten el registro y Perfil, y no al
      abrir el registro: antes, quien entraba primero a Perfil veía «Sin añadir» y la añadía otra vez. `seedFromProfile`
      ya usa el id que sale del nombre, así que no duplica ni devuelve una archivada. Con un error de lectura no se
      siembra.
    - «Sin añadir» se lee menos que el dato: 13 y un gris más suave, igual en todos los paneles.
    - «Editar» de «Mi salud» y de «Para urgencias» sigue al pie del panel, a la derecha, como píldora con lápiz y del
      ancho de su texto. «Sobre mí» conserva su botón de texto, por el ancho de la tarjeta.

### Estética del prototipo

20. **Cada pantalla se arma desde su plantilla del prototipo.**
    - La fuente es `porphyria-navigator-vista-staging/concept-narrative.html` (y su versión en Vercel con `?flow=all`).
      La estructura, los colores, los íconos y las imágenes son los del prototipo; los textos, los de las specs.
    - Plantillas:
      - Inicio: el que arma `renderHomeV2` en el prototipo, no el HTML fijo de la pantalla.
        - La tarjeta índigo «Hoy» (radio 24, relleno 14/16) con el dato y, si toca, el botón de la toma (blanco con
          borde sobre el índigo, 44 dp).
        - El escenario de Porphy (`.hm-scene`): cielo de día `#FFFDF7`→`#FFF6E6` con un sol de azafrán al 38 %, o de
          noche, un degradado radial `#4A3A8E`→`#2B2260` con cinco estrellas y una luna; Porphy de 74 dp; el globo
          blanco con radio 12/12/12/4 y su punta; la loma `#FFE08A`→`#FFD35C` (de noche, azafrán al 24 %). El botón
          principal es índigo de día y `#FFB805` con texto índigo de noche. Se dibuja con `react-native-svg`, que ya
          está, y `expo-linear-gradient`.
        - La hora del escenario la da el reloj del celular (6:00 a 17:59 es de día); el modo oscuro de la app lo
          deja de noche.
        - Las poses salen de `assets/porphy/`: `point-happy`, `point-curious` y `hug-joy`. El salto al registrar usa
          Reanimated y se apaga con `useReducedMotion`.
        - La fila de la tarjeta de urgencias (`.hm-er`): `#FFF5F6` con borde `#E8B4BD`, radio 16, cuadro de ícono
          blanco de 36 dp; tras una crisis, `crimson` lleno con el texto en blanco.
        - «Accesos rápidos» (`.hm-list`): una tarjeta blanca con filas de 36 dp de ícono separadas por `line`. Colores
          por destino: fármaco `#EDE8F7`/`#63499F`, luz `#FFF2D8`/`#8A5A00`, comunidad `#E4F6FA`/`#157A91`, Mi porfiria
          `#FFF1D9`/`#9A5B00`.
      - Tarjeta de urgencias: la que arma `finishErCard` y `layoutStaffCard` en el prototipo (la «opción B», como la
        ficha médica del celular), no el HTML fijo.
        - La tarjeta blanca va primero: la línea del nombre, el diagnóstico en 21 dp, el aviso ámbar (`#FBF1DD`, texto
          `#3D2A00`), la fila de la guía, los dos datos destacados en `soft` y las demás filas con el nombre arriba.
        - Debajo, los enlaces subrayados en `link`.
        - El dock fijo abajo (`.er-dock`): fondo blanco con `line` arriba, el botón `crimson` de 56 dp con radio 16 y
          los enlaces debajo. La confirmación se abre dentro del dock, encima del botón.
        - La pantalla va fuera de las pestañas, como una ruta de pila.
      - Fármacos: las frases en recuadros con casilla, «Qué significan las clases» plegable, el botón apagado en
        `lavender`; el campo de búsqueda `lavender` con radio 24, la nota con el punto verde, el recuadro «i», la tarjeta
        del resultado teñida por clase (`successSoft`/`successInk` para la segura, ámbar `calLow`/`calLowInk` para la
        de precaución, `dangerSoft`/`crimson` para la insegura) y el recuadro ámbar.
      - Mis avisos: la tarjeta agrupada de `Notifications` (filas de título y subtítulo con interruptor, separadas por
        `line`, relleno 16) y la tarjeta resumen de «Lo programado».
      - Mi porfiria: la cabecera de `My Type` y la cuadrícula de desencadenantes con ícono; las tarjetas del vídeo.
      - Comunidad y Opinar: `UPA Community` y `Feedback`.
      - Cuidados: la lista que arma `sortTxCards` y la hoja de `wireTxSheet` (decisión 6).
        - La nota en `soft` con borde `line`; la cabecera con la píldora blanca y su punto violeta.
        - Cada tarjeta (`.tx-card`): blanca, radio 16, relleno 14/16, el chip de estado (`Activo` con borde `link`,
          `En conversación` en `lavender`, `Detenido` en gris) y las filas separadas por una línea punteada.
        - La toma de hoy, en una franja `soft` al pie de la tarjeta.
      - Widget: `Home screen widget` (decisión 13).
    - Íconos: los del prototipo, con su par en `@expo/vector-icons`: Feather `file` (tarjeta), `sun` (luz),
      `heart` (Mi porfiria), `users` (Comunidad), `calendar` (eventos), `search`, `book-open` (biblioteca y guía para
      urgencias), `message-circle` (opinión), `phone` (pedir ayuda), `user` (contacto), `alert-triangle` (aviso de
      fármacos), `bell` (avisos), `info`, `plus` y `chevron-right`;
      MaterialCommunityIcons `pill` (fármacos y tratamientos) y `stethoscope` (especialista).
    - Porphy sale de `assets/porphy/`: `porphy-point-happy`, `porphy-point-curious` y `porphy-hug-joy` en el Inicio,
      `porphy-point-happy-mirror` y `porphy-point-happy` en el widget, y `porphy-party` en los logros que ya existen.
      Se copian del prototipo `porphy-point-curious.svg` y `porphy-point-happy-mirror.svg`.
    - Márgenes: 20 dp de pantalla (`sizes.screenPadding`) y 16 dp dentro de las tarjetas, en todas las pantallas de S3.
    - *Alternativa:* seguir con filas simples de `shared/ui`. Se descarta: Alina pidió la estética aprobada del
      prototipo.

21. **Ajustes del 15-12, tras probar la compilación de desarrollo.**
    - **Tomas «Según necesidad» con límite por vía.** Una regla pura (`freeDoseLimit`) da el tiempo entre tomas y el
      máximo al día. Solo evita anotar de más por error, no recomienda una dosis (RNF-07). Los números salen de fichas
      públicas, redondeados para no estorbar a nadie:

      | Vía o clase | Tiempo entre tomas | Máximo al día | Por qué |
      |---|---|---|---|
      | Inyección | 4 h | 2 | diclofenaco inyectable, 2 al día con horas entre una y otra (Voltarol, MSF); hemina, repetir no antes de 12 h (Panhematin) |
      | Procedimiento | — | 1 | una flebotomía o una infusión es una al día |
      | Por boca | 1 h | 6 | paracetamol cada 4 h y hasta 4 (NHS, HSE): el límite queda holgado para otros fármacos |
      | En la piel | 1 h | 8 | bloqueador solar cada 2 h en el día (NHS) |
      | Inhalada | 15 min | 12 | un inhalador de rescate se repite seguido |
      | Otra o «No sé» | 30 min | 8 | solo evita los toques repetidos |

    - **El registro, una fila por tratamiento**, para que «Tratamientos de hoy» no alargue la pantalla. Cuidados
      muestra todas.
    - **La tarjeta lleva a Perfil:** las cirugías, el especialista y las otras enfermedades se llenan en «Tu porfiria».
      La ruta `/profile?edit=health` abre ese panel editando.
    - **La luz con su dirección por defecto:** `app.config.ts` usa la dirección de `luz` si falta
      `PORPHY_SERVICES_URL`. No es secreta (el servicio pide la sesión), y sin ella el servidor de desarrollo caía en el
      doble que falla.
    - **La barra del teclado en las pestañas:** `Form` recibe `toolbarOffset`, el alto de la barra de pestañas, porque
      `KeyboardToolbar` se mide desde el borde de la pantalla de la pestaña.
    - **El nombre de la filial:** «Porfirias Unidas Latinoamérica», filial oficial de la United Porphyrias Association
      (UPA). Se nombra completo en la fuente de los textos y en el acceso («de Porfirias Unidas Latinoamérica», que
      cambia la spec `sign-in` al archivar); «UPA» queda donde el texto es corto («Le llegó a UPA», «Encuentro UPA»).
    - **Rótulo fijo con ejemplo:** un campo con `placeholder` deja su rótulo arriba desde el inicio (Material 3).
    - **Tras probar la APK (15-12, noche):**
      - la hoja deja libre el alto real de la barra del teclado (42 dp, `KEYBOARD_TOOLBAR_HEIGHT` de la librería), no 48;
      - un botón junto a un campo mide 56 dp. «Añadir» de la alergia es la píldora punteada (`AddPill size="field"`), como
        «+ Añadir otra alergia» y «+ Añadir una cirugía». Alina la eligió el 16-12 en el lienzo «Botones de Añadir en
        PorphyApp», entre los siete estilos de añadir que tiene la app;
      - el alta separa la barra de pasos del título con «Paso 1 de 2» y 16 dp, y el espacio de arriba vuelve a 16.
    - **16-12:** la barra de pestañas usa los cuatro íconos del prototipo como SVG en `assets/tabs/`, dibujados con
      `expo-image` y `tintColor` (no hay `react-native-svg`); «App y cuenta» abre al entrar a Perfil; la hora va en 12 h
      (`clockLabel` en `shared/domain/clock-time.ts`; se guarda en HH:mm como antes); y el widget se descubre de tres
      formas (spec `log-widget`, «La persona sabe que existe»), que Alina eligió en el lienzo «Cómo descubrir el widget
      de Porphy» con sus textos. `WidgetBridge` suma `supported()`, `isPlaced()` y `pin()` (`requestPinWidget` y
      `getWidgetInfo` de la librería, que ya está en la APK: sale por internet).

## Risks / Trade-offs

- [Muchas dependencias nativas nuevas y una APK nueva] → Se suman todas en la primera tarea, se compila una APK de
  desarrollo antes de seguir y se prueba que arranca. Lo demás llega por OTA sobre esa APK.
- [`react-native-android-widget` puede no ser compatible con Expo 58 y React Native 0.88] → El widget va al final del
  orden. Si la prueba de compilación falla, se recorta (RF-50 es de prioridad media) y se dice en el informe.
- [Android puede retrasar o callar las notificaciones exactas en modo de ahorro] → Se usan notificaciones con fecha
  (`SCHEDULE_EXACT_ALARM` no se pide). Un retraso de minutos se acepta para los recordatorios, y se dice en Mis avisos.
- [El plan de 14 días se agota si la app no se abre] → Es un límite aceptado: la app se reprograma cada vez que se abre.
- [La inscripción guarda el `uid`, que no aparece en la vista previa] → Es un identificador técnico, no un dato de la
  persona. Sirve para que nadie inscriba a otra persona. Alina lo revisa con la spec.
- [`react-native-keyboard-controller` y `react-native-reanimated` deben ser compatibles con Expo 58 y React Native
  0.88] → Se instalan con `npx expo install` en la tarea 1.1 y se prueba la APK de desarrollo antes de seguir. Si no
  compilan, se usa la alternativa de la decisión 16 y se le dice a Alina.
- [El acordeón esconde datos que antes se veían de un vistazo] → El resumen de cada panel dice lo esencial, y la tarjeta
  de urgencias muestra todo en un solo lugar.
- [La exportación de muchas fotos puede ocupar mucha memoria] → Se comprime foto por foto, sin cargarlas todas a la vez.
- [Contenido sintético que se lee como definitivo] → El contenido vive en `ContentSource` con su versión y su fuente;
  UPA lo revisa y lo reemplaza antes de publicar, sin cambiar la app.

## Migration Plan

1. Archivar `v1-perfil-y-cuenta` antes de aplicar este change.
2. Programar todo con los dobles en memoria y el emulador. Las reglas reales solo hacen falta para probar con una
   cuenta: mientras no estén publicadas, la lectura de `app-config/current` se rechaza y la app deja todo encendido.
3. Al final (Alina, 14-12): desplegar las reglas nuevas (`firebase deploy --only firestore:rules`), con sus tests en
   verde, y crear `app-config/current` con todo encendido y sin versión mínima.
4. Subir el vídeo a Hosting.
5. Compilar la APK nueva con EAS (perfil `preview`): las dependencias nativas no llegan por OTA. La compila el flujo
   `.eas/workflows/preview.yml` con el push a `main`.

Vuelta atrás: apagar funciones desde `app-config/current`. Las reglas anteriores se pueden volver a desplegar sin
perder datos, porque las colecciones nuevas no tocan `patients`.
