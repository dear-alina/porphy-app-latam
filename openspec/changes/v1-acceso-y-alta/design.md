## Context

- El acceso ya existe sin commit en `tecnologia/app`:
  - el contrato `Session` (`src/platform/session.ts`), con su adaptador de Firebase y su doble;
  - `src/features/sign-in/` (dos pantallas, sus ViewModels y sus tests);
  - las rutas con `Stack.Protected` en `src/app/_layout.tsx`;
  - `+native-intent.tsx` para el enlace del correo.
- El perfil hoy es sintético: `src/features/access-profile/profile-store.ts` lee `profile.type` de `KeyValue` y, si
  no hay valor, usa AIP.
- `LocalDb` (`src/platform/local-db.ts`) envuelve la caché de Firestore. El registro escribe en
  `patients/{uid}/days/{fecha}`, y Firestore sube cada escritura en cuanto hay red, sin preguntar.
- La configuración de país (ADR-007) y los textos legales deberían llegar con el paquete de contenido (ADR-004), que
  todavía no existe. `ContentSource` solo ofrece `fieldsFor`.
- Restricciones: el linter de capas (`eslint.config.js`), los textos en español, RNF-19 (letra grande) y
  RNF-07/RF-21 (no interpretar). RNF-19 se cumple con el escalado de letra del sistema, que nunca se desactiva. Los
  tamaños base son los del prototipo (decisión 9).
- La prueba en el teléfono del 03-12 dio estos resultados:
  - Google funciona.
  - El enlace por correo abre Chrome con «Site Not Found», porque `/.well-known/assetlinks.json` da 404 y el
    sitio de Hosting nunca se publicó.

## Goals / Non-Goals

**Goals:**
- Un solo dato decide si el alta está hecha: el documento del perfil. Así, si la persona entra en otro teléfono con
  la copia en la nube activa, no repite el alta.
- Que, sin autorización, ningún dato salga del teléfono desde el primer arranque, no solo después del alta.
- Reglas del alta puras y probadas: edad, campos que faltan, año del diagnóstico y armado del perfil.

**Non-Goals:**
- Un selector de fechas nativo o librerías de formularios: se usan los controles de React Native.
- Reglas de seguridad de Firestore (change del registro diario).
- El paquete de contenido firmado: el país y los textos legales salen de datos locales con la misma forma.

## Decisions

1. **Tres estados de la app en el layout raíz.** Son `sin sesión → acceso`, `con sesión y sin alta → alta` y
   `lista → app`, con un `Stack.Protected` por estado. Mientras no se sabe si existe el perfil (primera lectura de la
   caché), se muestra una pantalla de carga en vez de redirigir.
   - *Alternativa:* redirigir desde cada pantalla. Se descarta porque reparte la lógica de acceso.
2. **El perfil vive en `patients/{uid}` dentro de `LocalDb`** (la caché de Firestore es la fuente de verdad,
   ADR-001). Lleva los datos personales, la porfiria, las otras enfermedades, la versión aceptada de los términos con
   su fecha y la autorización de la copia con su fecha. Si existe y la versión aceptada es la vigente, el alta está
   hecha.
   - `access-profile` deja de inventar AIP. Observa ese documento y guarda una copia del tipo en `KeyValue`, para la
     lectura síncrona que ya usa `useProfile`.
   - *Alternativa:* guardar el perfil solo en `KeyValue`. Se descarta porque no viajaría a otro teléfono y rompe
     ADR-001.
3. **La copia en la nube como contrato de plataforma.** Nuevo contrato `CloudSync` (`isEnabled()`, `enable()`,
   `disable()`), con dos adaptadores:
   - `cloud-sync.firestore.ts`, con `disableNetwork` y `enableNetwork` de Firestore;
   - un doble en memoria.

   La elección se guarda en `KeyValue` (`sync.enabled`, falso por defecto). La raíz de composición apaga la red de
   Firestore **antes de crear cualquier otro servicio**, salvo que esté autorizada. Con la red apagada, Firestore sigue
   guardando en el teléfono y deja las escrituras pendientes; al activar la copia, las sube.
   - *Alternativa:* no escribir en Firestore hasta autorizar. Se descarta porque obliga a dos almacenes y a migrar
     datos.
4. **País y textos legales por `ContentSource`.** Se amplía el contrato con `country()`, que devuelve `CountryProfile`
   (código, edad mínima, nombres de los niveles y el árbol de divisiones), y con `legalTexts()` (versión, política y
   términos). El doble en memoria carga Perú desde un archivo de datos con el catálogo oficial de ubigeo, con su
   fuente citada. Los textos legales del doble se rotulan como provisionales, pendientes de la asesoría legal, para
   que nadie los tome por definitivos.
   - *Alternativa:* fijar Perú en el código. Se descarta porque rompe ADR-007.
5. **Borrador del alta en `KeyValue`** (`onboarding.draft`, con el paso y las respuestas), guardado en cada cambio.
   Se borra al terminar. Así cumple «retoma el alta» sin escribir un perfil a medias en Firestore.
6. **Reglas puras en `src/features/onboarding/`:**
   - `age.ts`: mayor de edad según el país, con fecha local.
   - `missing.ts`: la lista de lo que falta, en orden, para «Falta: …».
   - `diagnosis.ts`: el año, entre el nacimiento y hoy.
   - `build-profile.ts`: el documento final a partir del borrador.

   Las otras enfermedades y la edad mínima van en `shared/domain` solo si otra funcionalidad las necesita; hoy no.
7. **Controles.**
   - La fecha de nacimiento es un campo `DD/MM/AAAA` con teclado numérico y validación.
   - Las listas largas (tipo, departamento, provincia, distrito) usan un `SelectField` nuevo en `shared/ui`: abre un
     modal con búsqueda y filas de 48 px. El campo que lo abre se ve como los demás campos (decisión 9).
   - Los segmentados son botones con `accessibilityState.selected`.
   - *Alternativa:* `@react-native-community/datetimepicker` y `@expo/ui`. Se descartan para no sumar controles
     nativos de formulario en este change. Las únicas dependencias nativas nuevas son las del aspecto (decisión 9).
8. **Ajustes del acceso.**
   - Se agrega la línea bajo Google y el aviso de la política.
   - La política se abre en una ruta modal `legal`, alcanzable con o sin sesión, que lee `legalTexts()`.
   - El resultado de entrar (Google o enlace) no navega por su cuenta: el layout decide por el estado (decisión 1).
9. **Aspecto visual: el del prototipo, solo con lo que usan estas pantallas.** La fuente es
   `porphyria-navigator-vista-staging/concept-narrative.html` (`auth`, `details` y la hoja de términos).
   - **Tema** en `src/shared/ui/theme.ts`:
     - `colors`:
       - índigo `#352A6F`, violeta `#63499F`, `#221B47`, `#A79BCB`;
       - lavandas `#E6E3F2`, `#EAE7F5` y `#F5F4FA`;
       - tinta `#14121F`, `#424362` y `#6E6585`;
       - líneas `#E7E5F0` y `#8F8AA0`.
     - `type`, con los roles title, screen-title, sheet-title, question, body, control, hint, caption y button, cada uno con su familia, tamaño e interlineado.
     - `radii` (12 y 16) y `shadow`.

     Los colores del registro diario (`clear`, `l0` a `l3`) se conservan. Los estados (seguro, precaución y
     peligro) se agregan cuando un change los use.
   - **Letras:** Josefin Sans (títulos, botones y secciones) e Inter (el resto), con `@expo-google-fonts/*`. Se
     cargan con `useFonts` en el layout raíz, mientras se muestra la pantalla de carga.
   - **Componentes** de `shared/ui`:
     - `Button` primario, secundario y de texto, de 44 px y 48 px en las hojas;
     - `TextField` con la etiqueta arriba, `*`, «opcional», la ayuda y el foco índigo de 2 px;
     - `Segmented`, en un contenedor lavanda con el segmento índigo y su ✓;
     - `Chips` en píldora;
     - `RoleCard`, `CheckRow` con borde, `StepBar`, `StickyFooter`, `BackButton`;
     - `MissingLine` con ⓘ y `Note` en lavanda.
   - **Porphy** reemplaza al logo en el acceso: un SVG de `assets/porphy-svg/` del prototipo, mostrado con
     `expo-image`. Los íconos son Feather, de `@expo/vector-icons`. La «G» de Google es su SVG de marca.
   - **Adaptaciones al prototipo:**

     | Prototipo | LATAM |
     |---|---|
     | Logo de UPA, «BY UPA» | Porphy, «PorphyApp», «de UPA Latinoamérica» |
     | Cuenta de demostración, «I opened the link» | Correo real, «Revisa tu correo», «Reenviar», «Usar otro correo» |
     | Apple y Google | Solo Google (Android) |
     | Estado y ZIP de EE. UU. | Departamento, provincia y distrito (`country()`) |
     | Fecha con selector nativo | Campo `DD/MM/AAAA` (decisión 7) |
     | «Track my cycle» | No va (fuera de este change) |
     | Casilla «Send crash reports» en la hoja | Casilla de la copia en la nube, sin marcar (decisión 3) |
     | «I accept» al llegar al final | Igual: «Acepto» se habilita a 8 px o menos del final; «Ahora no» cierra la hoja |

   - *Alternativa:* conservar el morado `#592989` y los 17 px. Se descarta por decisión de Alina: la app se ve como
     el prototipo aprobado.
10. **Sitio mínimo de Hosting para el enlace por correo.** `tecnologia/hosting/` lleva:
    - `firebase.json`, sin ignorar los archivos con punto, para que suba `.well-known`;
    - `.firebaserc` con `porphyapp-latam`;
    - `public/.well-known/assetlinks.json` con `lat.porphyria.porphyapp.dev` y las SHA-256 de EAS y de depuración;
    - `public/index.html`, que en español pide abrir el enlace en el teléfono con la app.

    No cambia el código del acceso. Tras publicarlo, se reinstala la APK para que Android verifique el dominio.
    - *Alternativa:* un dominio propio de enlaces (`linkDomain`). Se descarta por ahora porque el dominio por
      defecto basta.
11. **Completar el acceso con el enlace sin perderlo en el camino.**
    - Después de publicar el Hosting (03-12), el enlace ya abre PorphyApp, pero vuelve a la pantalla de acceso.
      Firebase Authentication solo tiene el usuario de Google, así que el acceso con correo nunca se completó.
    - **Causa** (comprobada con `renderRouter`): `+native-intent` pasaba el enlace como parámetro
      (`/sign-in-complete?link=<codificado>`), y Expo Router lo decodifica dos veces. El enlace interno
      (`/__/auth/action?apiKey…&mode=signIn&oobCode…`) se parte en el primer `&`, y Firebase deja de verlo como un
      enlace de acceso.
    - **Corrección:**
      - `+native-intent` guarda el enlace completo en un buzón en memoria de `sign-in` y redirige a
        `/sign-in-complete` sin parámetros. Los dos corren en el mismo proceso de JavaScript.
      - El adaptador desenvuelve `/__/auth/links?link=…` y usa el enlace interno. Firebase acepta los dos, pero el
        interno no depende de cómo el SDK nativo lea el envoltorio.
    - **Al entrar** (decisión de Alina del 03-12):
      - Porphy con «Entrando…» mientras Firebase confirma.
      - Con la sesión iniciada, el layout lleva solo al paso 1 del alta, sin botón, como el prototipo, que va de `auth` a `details`.
      - El paso 1 muestra «Entraste con {correo}» en un aviso lavanda. Para eso, `SessionUser` suma `email`: vive solo en memoria, sale de Firebase Auth y no se guarda en el teléfono ni en Firestore.
    - Sin respaldo para pegar el enlace por ahora. Si el enlace falla, la persona puede pedir otro o entrar con Google.
    - *Alternativa:* codificar el enlace dos veces o en base64. Se descarta porque depende de cuántas veces
      decodifique el enrutador, y eso puede cambiar entre versiones.

12. **Ajustes de la revisión con /impeccable (03-12, 27/40).** Alina eligió los 6 problemas prioritarios, la casilla fija y
    dos cambios de requisitos:
    - **«Acepto» nunca queda muerto:** `accept()` con try/finally y un `error` en el ViewModel; el botón dice «Guardando…».
      La copia se activa *antes* de escribir el perfil: si falla, no se guardó nada, la hoja sigue abierta y se puede
      reintentar o desmarcar la casilla. (Con el perfil guardado primero, la app pasaría sola al registro y el aviso no se
      leería.) El perfil sigue siendo el primer documento escrito, con la autorización y su fecha.
    - **Casilla de la copia fija:** `LegalSheet` recibe un bloque `pinned` entre el texto y las acciones. La casilla deja de
      depender del largo del texto legal.
    - **Pie más corto:** `missingLine` muestra hasta 3 faltantes y «y N más».
    - **«Falta» lleva a cualquier campo:** cada campo registra su posición (`onLayout`) y la pantalla hace `scrollTo`. Un
      `SelectField` puede abrirse desde fuera.
    - **Sí siempre primero** en todas las preguntas de sí o no.
    - **Letra:** texto legal con `type.body` (14 px); nada por debajo de 12 px («Llegaste al final.», «de UPA Latinoamérica»).
    - **Distrito opcional** (cambia RF-06): `CountryProfile` marca cuántos niveles son obligatorios (`requiredLevels: 2` en
      Perú). `aboutYouStatus` y `buildProfile` aceptan un distrito vacío.
    - **Versión legible:** `LegalTexts` suma `versionLabel` («provisional · diciembre de 2026»); `version` sigue siendo el
      identificador que se guarda al aceptar.
    - **Nombres y apellidos en una columna**, para que no se corten los nombres compuestos.

13. **El enlace se perdía en el arranque en frío, y textos simples (03-12).**
    - **Evidencia** (`adb logcat` en el celular de Alina):
      - Gmail abre PorphyApp con `VIEW https://porphyapp-latam.firebaseapp.com/...`, con el dominio verificado.
      - MIUI ya había matado la app, así que arranca de cero.
      - En ese arranque no hay ninguna llamada de FirebaseAuth para completar el acceso, y la app cae en «Revisa tu correo».
    - **Causa:** `RootLayout` mostraba un spinner mientras cargaban las letras (`useFonts`), y `RootNavigator` otro mientras
      cargaba el perfil. Sin navegador en el primer render, Expo Router pierde la ruta inicial (`/sign-in-complete`), y al
      montarse el `Stack` empieza en `index`, que lleva a `/sign-in`.
    - **Corrección:**
      - El `Stack` se monta siempre. Las letras cargan sin bloquear: un instante de letra del sistema, que desaparecerá
        al embeberlas en la APK con el plugin `expo-font` en el próximo build nativo.
      - Mientras carga el perfil, no se abre ningún grupo protegido e `index` espera.
      - `AppShell` recibe los servicios para poder probarlo. `app-shell.test.tsx` reproduce el arranque en frío con las
        letras sin cargar: fallaba antes y pasa después.
    - **Textos simples** (regla nueva de Alina, en `openspec/config.yaml`): todos los textos visibles del change se reescriben
      claros y cortos («¿Quién usará la app?», «Yo soy el usuario», «Alguien que cuido», «celular», «Solo vemos tu correo de Google.»).
      Las specs citan los textos nuevos.
    - **Firestore no existía** en `porphyapp-latam`. Alina lo crea en `southamerica-west1` (Santiago, la más cercana a Perú,
      y no se puede cambiar), en modo de producción, con una regla provisional de solo dueño hasta que el change
      `v1-registro-diario-firestore` versione `firestore.rules` con sus tests.

## Risks / Trade-offs

- [Se apaga la red de Firestore tarde y se escapa una escritura] → La raíz de composición apaga la red antes de
  construir los demás servicios. Un test con el doble comprueba que, sin autorización, no se intenta subir nada.
- [Perfil a medias si la app muere al guardar] → Se escribe un solo documento al final. Hasta ese momento, todo está
  en el borrador local.
- [Catálogo de ubigeo desactualizado o de fuente dudosa] → Solo fuente oficial (INEI o RENIEC), con la fecha y la URL
  en el archivo. El reemplazo llega con el paquete de contenido.
- [Textos legales provisionales confundidos con definitivos] → Están rotulados en el propio texto, y la versión
  empieza en `0-provisional`.
- [Quitar el grupo sanguíneo y las alergias del alta deja la tarjeta vacía] → La tarjeta los pedirá al abrirse, y hasta
  ese change dirá «Sin completar». RF-07 y CU-01 se actualizan para que la documentación no contradiga el código.
- [La sesión de Codex está editando `docs/`] → Antes de tocar RF-07 y CU-01, revisar `git diff` y editar solo esas
  secciones.

- [Letra base de 14 px pequeña para personas con síntomas] → No se desactiva `allowFontScaling`: la letra crece con
  el ajuste del teléfono. Hay que probar las pantallas con la letra del sistema al máximo, sin textos cortados.
- [Las letras no cargan y la app arranca con la del sistema] → La pantalla de carga espera a `useFonts`. Si falla,
  la app sigue con la letra del sistema y no se bloquea.
- [El correo en memoria se confunde con un dato guardado] → `SessionUser.email` no se escribe en `KeyValue` ni en el
  perfil. Un test del doble comprueba que, después de entrar, no quedan correos guardados salvo el pendiente, que se
  borra al completar.
- [`assetlinks.json` publicado pero Android no verifica] → Se comprueba con la API Digital Asset Links y se
  reinstala la APK. Mientras tanto, el enlace se puede abrir a mano con «Abrir con PorphyApp».

## Migration Plan

- No hay usuarios reales: con un perfil sintético previo en `KeyValue` y sin documento de perfil, la app pide el alta.
- Rollback: revertir el change devuelve el perfil sintético. El documento `patients/{uid}` queda sin uso.

## Open Questions

- La URL definitiva de la política y los términos para Perú, que depende de la asesoría legal (Ley N.º 29733). No
  cambia el diseño: solo cambian el texto y la versión.
