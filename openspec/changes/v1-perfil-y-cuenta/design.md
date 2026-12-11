## Context

- **Perfil hoy:**
  - `features/profile` muestra el nombre, la tarjeta del tipo con la hoja «Cambiar tu tipo» (`change-type.ts`,
    `use-profile-screen.ts`) y «Cerrar sesión»;
  - el perfil se guarda en `patients/{uid}` con `createPatientProfileStore` (`features/access-profile`);
  - `PatientProfile` (`shared/domain/profile.ts`) no tiene datos de urgencias ni especialista, y guarda
    `cloudCopyAuthorizedAt`.
- **Otras enfermedades:** viven en `patients/{uid}/conditions/{id}` (`features/daily-log/condition-store.ts`, con
  `Condition` en `condition.ts`). El store ya añade, restaura y siembra. Faltan renombrar, cambiar el color y archivar.
  `daily-log/index.ts` todavía no las exporta.
- **Fotos:**
  - `platform/camera.ts` (`PhotoFiles`: `save`, `uriOf` y `remove`) las guarda en `Paths.document/photos/{id}.jpg`, con
    `expo-file-system`;
  - `Lesion.photos` es una lista de `{ id, date }`;
  - la spec `daily-log` dice que nunca salen del celular.
- **Copia en la nube:**
  - el contrato `CloudSync` (`isEnabled`, `enable` y `disable`) usa la clave `sync.enabled` en `KeyValue`;
  - `cloud-sync.firestore.ts` enciende o apaga la red de Firestore.
- **Sesión:**
  - `Session` ya da `deviceId()`, un UUID guardado en MMKV, e `idToken()`;
  - los días llevan `deviceId`.
- **Tema:**
  - `shared/ui/theme.ts` exporta `colors`, `type`, `radii`, `sizes` y `shadow` fijos, que unos 23 archivos leen dentro de
    `StyleSheet.create` al cargar el módulo;
  - `app.config.ts` fija `userInterfaceStyle: 'light'`;
  - el prototipo tiene el selector «System · Light · Dark», pero no tiene colores oscuros.
- **Servicios:** `tecnologia/servicios` (Express 5) ya tiene `requireSession` (`auth.ts`) y `createApp({ provider,
  verifyToken })` con inyección, tests con `supertest`, `openapi.yaml` y el despliegue con `npm run deploy`.
- **Prototipo:** `profile`, en `docs/pantallas/01-onboarding.md` (D172, D173 y D201): cuatro paneles, filas de etiqueta y
  valor, «Edit», «Save» y «Cancel» por panel, «Other conditions» con su hoja, «Medical history», «Devices» y «Delete my
  account» como última fila.
- **Decisiones de Alina (09-12):**
  - «Para urgencias» va en este change;
  - las fotos en la nube, completas;
  - el borrado es inmediato y se avisa en la app, sin correo;
  - una paleta oscura nueva para toda la app;
  - en el lienzo «Propuesta: Mi perfil y cuenta» aprobó:
    - «Sobre mí» antes de «Mi salud»;
    - Material 3 en toda la app, con las esquinas originales;
    - la paleta oscura con los roles de Material 3;
    - el selector de fecha en el alta y en Perfil;
    - «Apariencia» en botones conectados (cambió el 09-12 tras la prueba: tres píldoras, decisión 15);
    - los colores nuevos de las otras enfermedades («Miel» en vez de «Mantequilla»), elegidos con botones que muestran
      su nombre y sin fondo de color en las tarjetas del registro.
- **Componentes compartidos hoy:** `shared/ui/form.tsx` tiene `TextField` (con la etiqueta arriba), `Segmented`, `Chip`,
  `Button`, `Note` y `MissingLine`. Además están `toast.tsx`, `bottom-sheet.tsx` y `select-field.tsx`. Los usan el
  acceso, el alta, el registro y el perfil. La barra de pestañas (`app/(app)/_layout.tsx`) ya tiene íconos, y marca la
  activa con una raya corta y la letra en negrita.

## Goals / Non-Goals

**Goals:**
- «Mi perfil» completo, editable sin conexión, con el editor de urgencias listo para que la tarjeta lo reuse en S3-A.
- Cero datos fuera del celular sin una autorización explícita. Las fotos salen cifradas, y la nube no puede verlas
  (RNF-02).
- Que un celular perdido no pueda seguir escribiendo en la cuenta ni deshacer su cierre.
- El modo oscuro en toda la app sin duplicar las pantallas.

**Non-Goals:**
- El correo de fin del borrado, el acceso con Apple y la exportación antes de borrar.
- Cifrar con una clave propia de la persona todos los datos de Firestore. RNF-02 acepta ese riesgo en V1.
- Impedir que un celular cerrado lea mientras sigue sin conexión (RF-09).

## Decisions

1. **«Mi perfil» por paneles (`features/profile`).**
   - `profile-screen.tsx` arma los cuatro paneles, en el orden Sobre mí, Mi salud, Para urgencias y App y cuenta, con un
     componente común, `Panel`, que tiene título, filas, «Editar» y el editor en el mismo lugar.
   - `use-profile-screen.ts` guarda qué panel se edita (`editing: 'about' | 'health' | 'emergency' | null`). Cada panel
     tiene su ViewModel pequeño: `use-about-panel.ts`, `use-health-panel.ts` y `use-emergency-panel.ts`.
   - Las reglas son puras y viven en `profile-rules.ts`: obligatorios, mayoría de edad (reusa la regla del alta),
     cirugías (mes sin año), talla de 40 a 250, peso de 2 a 300 y contactos.
   - **Guardar:** `createPatientProfileStore(...).save()`, primero en el celular. El Inicio y la tarjeta leen el mismo
     documento.
   - **«Última hospitalización»:** sale de una lectura nueva del registro, `useLastHospitalStay()`, exportada por
     `daily-log/index.ts`. Busca el último día con la marca «Me quedé en el hospital».
2. **Datos nuevos en `PatientProfile`**, todos opcionales para no romper los perfiles guardados:
   - `emergency`: grupo sanguíneo, alergias, talla, peso y contactos;
   - `specialist`;
   - `surgeries`;
   - `photoConsent: { version, at } | null` y `photoConsentRevokedAt`.

   Unidades fijas: cm y kg.
3. **Otras enfermedades.**
   - `condition-store.ts` gana `update(id, { name, color })`, `archive(id)` y `restore(id)`.
   - `daily-log/index.ts` exporta `useConditions` y el store, para que Perfil no duplique la lógica.
   - El selector de colores sale de `add-condition-sheet.tsx` y pasa a `shared/ui` como `ColorPicker`, con los seis
     círculos de la decisión 14. Lo usan «Añadir» y «Editar».
   - **Los colores nuevos** (decisión 14) se guardan con el mismo código (`peach`, `butter`, `mint`, `sky`, `rose` y
     `sand`), así que lo ya anotado cambia de color sin migrar nada.
4. **Modo oscuro.**
   - `theme.ts` pasa a dos paletas, `lightColors` y `darkColors`, con las mismas claves. `type` y `shadow` se vuelven
     funciones de la paleta.
   - **`ThemeProvider`** (en `shared/ui`):
     - lee la elección (`appearance`: `system`, `light` o `dark`) en `KeyValue`;
     - lee `useColorScheme()`;
     - da `useTheme()`.
   - **Estilos:** cada pantalla cambia `StyleSheet.create({...})` del módulo por `const useStyles = makeStyles((t) =>
     ({...}))`, memorizado por paleta.
   - **El cambio es mecánico**, archivo por archivo. En el mismo recorrido, cada pantalla pasa a los componentes de la
     decisión 12.
   - **Las paletas**, con los roles de Material 3 (claro / oscuro). Alina las aprobó el 09-12 en los tableros F y M5
     del lienzo:

     | Rol | Dónde va | Claro | Oscuro |
     |---|---|---|---|
     | `surface` | fondo de las pantallas | `#FFFFFF` | `#14121F` |
     | `surfaceContainerLow` | hojas; tarjetas en oscuro | `#F5F4FA` | `#1E1A33` |
     | `surfaceContainer` | barra de pestañas, menús | `#EFEDF7` | `#231E3B` |
     | `surfaceContainerHigh` | diálogos | `#EAE7F5` | `#2A2447` |
     | `onSurface` | texto | `#14121F` | `#ECEAF5` |
     | `onSurfaceVariant` | etiquetas, apoyo, íconos | `#424362` | `#CFCAE3` |
     | `outline` | bordes de campos y chips | `#827C95` | `#7A7399` |
     | `outlineVariant` | divisores, contorno de tarjetas | `#E7E5F0` | `#2E2850` |
     | `primary` / `onPrimary` | botón relleno, interruptor, error de campo | `#352A6F` / `#FFFFFF` | `#A79BCB` / `#14121F` |
     | `secondaryContainer` / `on…` | píldora de la pestaña, chip elegido | `#E0DBF2` / `#221B47` | `#3A3366` / `#F2F0FA` |
     | `error` / `onError` | solo lo que borra | `#9C172D` / `#FFFFFF` | `#F08A9B` / `#14121F` |
     | `inverseSurface` / `inversePrimary` | snackbar, tooltip y su acción | `#221B47` / `#C4B8F0` | `#ECEAF5` / `#352A6F` |
     | `link` (propio) | botones de texto | `#63499F` | `#C4B8F0` |

     - En claro, el fondo de las pantallas pasa de lavanda a blanco, y el gris de los bordes de `#8F8AA0` a `#827C95`,
       para llegar a 3:1 también sobre los diálogos.
     - En oscuro, las superficies se distinguen por el tono, sin sombras.
     - Los tonos del calendario, de la luz y de las alertas oscurecidos, con sus bordes, son los del tablero F.
     - El contraste se comprueba con una prueba pura (`contrast.test.ts`), con los valores de los tableros: 4,5:1 en el
       texto y 3:1 en los bordes.
   - **Nativo:** `app.config.ts` pasa a `userInterfaceStyle: 'automatic'`, y la barra de estado y la de pestañas leen el
     tema. El visor de fotos se queda oscuro siempre.
   - *Alternativa:* `PlatformColor` o un CSS-in-JS. Se descarta: los colores de marca no son del sistema, y una librería
     nueva cambia todas las pantallas igual.
5. **Copia en la nube después del alta (`features/profile` + `CloudSync`).**
   - **Encender:**
     - escribe `cloudCopyAuthorizedAt` en el perfil;
     - llama a `cloudSync.enable()`, que ya sube lo pendiente;
     - el estado sale de `useSyncState()`, que dice si hay escrituras pendientes, con `waitForPendingWrites` y un
       `onSnapshot` de metadatos.
   - **Apagar:** llama a `cloudSync.disable()`. Lo que ya subió se queda en la nube.
6. **Fotos en la nube (contrato nuevo `PhotoBackup` en `platform/`).**
   - **La clave:**
     - una clave AES-256 por cuenta, que se crea con `expo-crypto` la primera vez que se da el consentimiento;
     - se guarda en `patients/{uid}/keys/photos` (`{ key, createdAt }`);
     - no viaja en ningún otro lado.
   - **El cifrado:**
     - AES-256-GCM con `@noble/ciphers`, en JavaScript;
     - el archivo es `nonce (12 bytes) || cifrado`.
     - *Alternativa:* `react-native-quick-crypto`. Se descarta: es otro módulo nativo para un uso puntual. Una foto de
       unos 300 KB se cifra en menos de 1 s en el celular de prueba, y si no alcanza, se cambia el adaptador.
   - **El adaptador** `photo-backup.firebase.ts`:
     - lee los bytes con `expo-file-system`;
     - cifra;
     - sube con `@react-native-firebase/storage` a `photos/{uid}/{photoId}`;
     - para bajar, descarga a un archivo temporal, descifra y guarda con `PhotoFiles`.
   - **El doble:** `photo-backup.memory.ts`, que guarda en un mapa y deja comprobar que lo subido no es el original.
   - **Qué hay en la nube:** `LesionPhoto` gana `inCloud: boolean`. La lesión viaja por Firestore, así que el celular
     nuevo sabe qué fotos tienen copia.
   - **Una cola en `KeyValue`** (`photos.pending`) reintenta subidas y borrados al volver la conexión. Se vacía al iniciar
     la app y cuando la red vuelve.
   - **Revocar:**
     - marca `photoConsentRevokedAt`;
     - vacía la cola de subidas;
     - lista y borra `photos/{uid}/`, borra la clave y pone `inCloud: false` en las fotos;
     - sin red, deja el borrado en la cola.
   - **Desde el registro:** `features/daily-log` llama a `photoBackup` solo a través de un hook nuevo,
     `usePhotoBackup()`, que decide según el consentimiento.
7. **Celulares (contrato `Devices` en `platform/`).**
   - **Al abrir la app con sesión:** se hace un `upsert` de `patients/{uid}/devices/{deviceId}` con `name` y
     `lastActiveAt`.
     - `name` sale de `Platform.constants.Brand` y `Model` en Android, sin una dependencia nueva.
     - `lastActiveAt` se actualiza como máximo una vez cada hora.
   - **El celular escucha su propio documento.** Si llega `closedAt`, borra lo local (decisión 9) con el aviso «Se cerró
     tu sesión desde otro celular.».
   - **Cerrar otro celular:** `AccountService.closeDevices(target)` llama al servicio.
   - **Las reglas:**
     - la app no puede escribir `closedAt`, ni tocar un documento que ya lo tiene;
     - un día con un `deviceId` cerrado se rechaza con `get()` del documento del celular.
   - *Alternativa:* `revokeRefreshTokens` en el servidor. Se descarta: cierra también el celular que pide el cierre, y la
     persona tendría que volver a entrar.
8. **Servicios (`tecnologia/servicios`).**
   - `createApp` gana `account: AccountAdmin`, con `deleteAccount(uid)` y `closeDevices(uid, callerDevice, target?)`.
   - **El adaptador `firebase-admin`:**
     - `firestore.recursiveDelete(doc('patients/' + uid))`;
     - `storage.bucket().deleteFiles({ prefix: 'photos/' + uid + '/' })`;
     - `auth.deleteUser(uid)`, que trata `auth/user-not-found` como ya borrado;
     - el cierre de celulares, con una escritura por lotes de `closedAt`.
   - **El doble en memoria** sirve a los tests con `supertest`.
   - **Las rutas:** `src/account/route.ts` y `src/devices/route.ts`.
   - **Las respuestas:**
     - `200 { deleted: true }`;
     - `200 { closed: [...] }`;
     - `400` y `401`;
     - `503` con `{ error, message }` en español.
   - **El despliegue:** la cuenta de servicio de Cloud Run necesita los roles de Firestore (`datastore.user`), de Storage
     (`storage.objectAdmin`) y de Auth (`firebaseauth.admin`). Se dan con `gcloud` y el permiso de Alina.
9. **Borrar lo local (`Session.deleteLocalData()`).** Lo usan el borrado de la cuenta y el cierre remoto, en este orden:
   1. `signOut()`;
   2. `firestore().terminate()` y `clearPersistence()`;
   3. borrar la carpeta `photos`;
   4. `keyValue.clearAll()`, que conserva solo `appearance` y una clave `access.notice` con el aviso que debe ver el
      acceso;
   5. `Updates.reloadAsync()`, para empezar limpio.

   El doble en memoria vacía sus mapas. La pantalla de acceso lee y borra `access.notice`.
10. **Cloud Storage.**
    - Se crea el bucket por defecto en `southamerica-west1`.
    - `tecnologia/firebase` gana `storage.rules`, el emulador de Storage en `firebase.json` y `storage.rules.test.js`. El
      CI «Reglas» corre las dos suites.
11. **Textos**, siguiendo la regla de textos simples:
    - «Mi perfil», «Mi salud», «Sobre mí», «Para urgencias», «App y cuenta»;
    - «Editar», «Guardar», «Cancelar», «Sin añadir»;
    - «Otras enfermedades», «Archivar», «Archivadas», «Restaurar», «Se guarda como …»;
    - «Historia médica», «Cirugías previas», «Última hospitalización», «Especialista»;
    - «Salen en tu tarjeta de urgencias.»;
    - «Apariencia» con «Sistema», «Claro» y «Oscuro», en tres píldoras;
    - «Copia en la nube», «Fotos en la nube», «Celulares», «Este celular»;
    - «Privacidad y términos», «Borrar mi cuenta», «Tu cuenta se borró.», «Se cerró tu sesión desde otro celular.»;
    - «No se borró tu cuenta» (título del error), «Reintentar», «* Obligatorio», «Más opciones», «Quitar {alergia}» y
      «Miel»;
    - del lienzo «Ajustes de Perfil tras la prueba» (09-12):
      - «Mes (opcional)»;
      - «+ Añadir una cirugía», «+ Añadir especialista» y «Quitar especialista»;
      - «Falta: año del diagnóstico», el mismo texto del alta;
      - «Código de país» y «En {país} son {n} números.» (por ejemplo, «En Perú son 8 o 9 números.»);
      - «Revisa lo marcado arriba.», junto a «Guardar» cuando está apagado;
      - «Todo es opcional.», al inicio de «Para urgencias»;
      - «Añadir alergia», «¿Tienes otra?» y «+ Añadir otra alergia»;
      - «Color: {nombre}», arriba de los círculos de color.
12. **Material 3 en React Native (`shared/ui`).** La app es Expo y React Native, así que cada componente de Material 3 es
    un componente propio que sigue sus medidas y su comportamiento, con los roles de la decisión 4 y las esquinas de la
    app:

    | Material 3 | Componente | Medidas y comportamiento |
    |---|---|---|
    | Text field con contorno | `TextField` | 56 dp de alto, esquinas de 12, la etiqueta dentro y sobre el borde al escribir, `*` en los obligatorios; error en el campo (texto de apoyo, ícono, borde `primary` de 2 dp) anunciado con `accessibilityLiveRegion` |
    | Chips de selección | `PillGroup` | la píldora de «Lesión nueva», la única de la app (decisión 15) |
    | Input chip | `InputChip` | píldora con un botón «Quitar {nombre}» de 48 dp de área |
    | Text field con prefijo | `PhoneField` | un `TextField` con el código de país dentro, a la izquierda (decisión 18) |
    | Banner | `Banner` | aviso de nivel 3 (decisión 16) |
    | Switch | `SwitchRow` | carril de 52 × 32, toda la fila tocable, `accessibilityRole="switch"` con su nombre |
    | List item con menú | `ListItem` + `Menu` | 56 dp, botón «Más opciones» de 48 dp, menú en `surfaceContainer` |
    | Tooltip | `Tooltip` | se abre con un botón «i» de 48 dp |
    | Snackbar | `Snackbar` | reemplaza a `Toast`: encima de la barra de pestañas, se va solo, una acción opcional |
    | Dialog | `Dialog` | esquinas de 28, `surfaceContainerHigh`, botones de texto de 48 dp; puede mostrar progreso y no cerrarse al tocar fuera |
    | Bottom sheet | `BottomSheet` | esquinas de 28, asa de 32 × 4, `surfaceContainerLow` |
    | Botones | `Button` | 40 dp visibles y 48 de área, esquinas de 12, el relleno sin sombra |
    | Card con contorno | `Card` | esquinas de 16, contorno `outlineVariant` |
    | Navigation bar | barra de pestañas | 80 dp, píldora de 64 × 32 en `secondaryContainer` detrás del ícono activo |

    - Las pantallas del acceso, el alta, el Inicio, el Registro, la Luz y Cuidados pasan a estos componentes en el mismo
      recorrido de la decisión 4. No se rediseñan: solo cambia el componente.
    - Los tests buscan por rol y por nombre. Cambian los que dependían de `Segmented` o del `Toast`.
    - `ChoiceChips`, `ConnectedButtons`, `Chip` y `Note` salen tras la prueba en el celular del 09-12: los reemplazan
      `PillGroup` y los avisos de la decisión 16.
    - *Alternativa:* React Native Paper, que implementa Material 3. Se descarta: trae su propio tema y sus propias
      esquinas, y habría que pelear con él para conservar las de la app, las letras y la paleta. Los componentes propios
      ya existen y se ajustan.
13. **La fecha de nacimiento.** `BirthDateField` (en `shared/ui`) muestra un `TextField` con un ícono de calendario.
    - Al tocarlo, abre el selector de fecha de Material 3 de Android con `@react-native-community/datetimepicker`
      (`design="material"` e `initialInputMode="keyboard"`), con el título «Fecha de nacimiento» y la fecha máxima de hoy.
    - Lo usan el alta y «Sobre mí», con la misma regla de mayoría de edad y el mismo texto del alta.
    - Es un módulo nativo: va en la misma APK que `@react-native-firebase/storage`. En los tests y en web, un doble
      muestra el campo para escribir.
14. **Los colores de las otras enfermedades** (tablero M6), del mismo brillo y con fondo blanco en las tarjetas del
    registro:

    | Código | Nombre | Color | Claro / oscuro |
    |---|---|---|---|
    | `peach` | Durazno | `#D0694F` | 3,6 / 4,6 |
    | `butter` | Miel | `#AD7F24` | 3,6 / 4,7 |
    | `mint` | Menta | `#3E9474` | 3,7 / 4,6 |
    | `sky` | Cielo | `#4A82C4` | 4,0 / 4,2 |
    | `rose` | Rosa | `#C05D8C` | 4,0 / 4,1 |
    | `sand` | Arena | `#A07E5C` | 3,7 / 4,5 |

    Se eligen con seis círculos en una fila (36 dp visibles y 48 de área), aprobados en el lienzo del 09-12. El elegido
    lleva un anillo `primary` y un ✓ blanco dentro, y su nombre se lee arriba: «Color: Menta». Cada círculo se anuncia
    con su nombre y su estado (`radiogroup`).

Las decisiones 15 a 19 salen de la prueba de la APK en el celular (09-12) y del lienzo «Ajustes de Perfil tras la
prueba». Se aplican en toda la app, también en el alta y en el acceso.

15. **Una sola píldora (`PillGroup`).** La de «Lesión nueva» y «Lesiones abiertas» (`OptionChips`), pasada a `shared/ui`:
    - 48 dp de alto, borde de 1,5 en `outlineVariant`, esquinas de píldora y texto de 13 semibold en `onSurfaceVariant`;
    - la elegida: borde de 2 en `primary`, fondo `soft`, texto `primary` en negrita. **Sin ✓:** parte las palabras
      («Femeni/no», «Sistem/a») y no hace falta, porque el borde y la negrita ya la distinguen sin color;
    - dos formas de ordenarse: *ajustada* (se envuelve, como en lesiones) y *en cuadrícula* (columnas del mismo ancho,
      para pocas opciones cortas: así llenan la fila y no quedan cargadas a la izquierda);
    - una opción es `radio` dentro de un `radiogroup`; una píldora suelta que se prende y apaga («No lo recuerdo») es
      `checkbox`;
    - la píldora punteada «+ Añadir …» (en `link`) es un botón, con la misma forma.

    Reemplaza a `ChoiceChips`, `ConnectedButtons` y `Chip` en todas las pantallas. Cuadrículas aprobadas: sexo en 2,
    «Apariencia» en 3, grupo sanguíneo en 4 con «No lo sé» a lo ancho, «No» y «Sí» en 2. «¿Cómo se confirmó?» va
    ajustada (decisión 23).

    *Riesgo aceptado:* el borde de la no elegida (`outlineVariant`) no llega a 3:1, como en lesiones. La píldora se
    reconoce por su texto y su forma, y la elegida sí tiene un borde de 3:1 o más.
16. **Avisos en tres niveles.** `Note` (la caja lila) sale: hacía que una ayuda, un error y un problema se vieran iguales
    y del mismo tamaño que el contenido.

    | Nivel | Cuándo | Cómo se ve | Se va |
    |---|---|---|---|
    | 1 · ayuda (`Hint`) | explica un campo o una sección | ícono «i» y texto de 13 en `onSurfaceVariant`, sin caja; «Entraste con …» lleva un ✓ en `successInk` | no se va |
    | 2 · dato que falta | un dato falta o está mal | bajo su campo o su grupo: ícono de alerta y texto de 13 semibold en `primary` (`link` en oscuro); el campo con borde de 2 | al corregirlo |
    | 3 · `Banner` | pide algo para seguir: conexión, otro enlace, aceptar | caja en `secondaryContainer`, esquinas de 16, ícono en un círculo `primary` de 32, la primera frase en negrita y, si hay algo que hacer, su botón de texto | al resolverse |

    Lo que confirma algo que ya pasó sigue en el `Snackbar`, y lo que no se deshace, en un `Dialog`. Ninguno usa rojo.
    Cada uso de `Note` pasa a su nivel:
    - nivel 1: «Salen en tu tarjeta de urgencias.», «Verás información general. No es un diagnóstico.» y «Entraste con
      …»;
    - nivel 2: «Falta: cómo se confirmó» y «Añade al menos una alergia.»;
    - nivel 3: los errores del acceso y de completar la entrada, «Por ahora es solo para quien tiene porfiria…», el error
      de los términos y «Cambiamos la política o los términos…».
17. **Espacio estándar.** Valores del tema (`space`), que ninguna pantalla cambia a mano:
    - 16 dp entre un texto y un campo con contorno que va debajo, porque la etiqueta sobresale 8 dp del borde;
    - 12 dp entre campos, y entre un campo y una píldora en la misma fila;
    - 8 dp entre píldoras;
    - 4 dp entre un campo y su línea de error.

    En «Mi salud», el año del diagnóstico y «No lo recuerdo» van en una fila: el campo toma lo que sobra y la píldora su
    ancho. Con la letra muy grande, la píldora baja a la línea siguiente. Con «No lo recuerdo», el campo queda vacío y
    apagado.
18. **Teléfono con código de país (`PhoneField`).** Lo usan el especialista y el celular de cada contacto de urgencia. El
    alta no pide teléfono.
    - El código va dentro del campo, con su bandera: «🇵🇪 +51 ▾». Arranca con el país del perfil. Al tocarlo se abre la
      hoja «Código de país» con radios: el país del perfil primero y los demás en orden alfabético.
    - Los números se agrupan al escribir. Al llegar al máximo del país, el campo no acepta más. Con menos, al guardar
      dice «En {país} son {n} números.».
    - La tabla va en `shared/domain/phone.ts` (números sin el código del país):

      | País | Código | Números |
      |---|---|---|
      | Argentina | +54 | 10 |
      | Bolivia | +591 | 8 |
      | Brasil | +55 | 10 u 11 |
      | Chile | +56 | 9 |
      | Colombia | +57 | 10 |
      | Costa Rica | +506 | 8 |
      | Cuba | +53 | 8 |
      | Ecuador | +593 | 8 o 9 |
      | El Salvador | +503 | 8 |
      | Guatemala | +502 | 8 |
      | Honduras | +504 | 8 |
      | México | +52 | 10 |
      | Nicaragua | +505 | 8 |
      | Panamá | +507 | 7 u 8 |
      | Paraguay | +595 | 8 o 9 |
      | Perú | +51 | 8 o 9 |
      | República Dominicana | +1 | 10 |
      | Uruguay | +598 | 8 |
      | Venezuela | +58 | 10 |

    - Se guarda con su código, «+51 987654321», para que la tarjeta de urgencias lo muestre listo para llamar. Un número
      guardado antes, sin código, se lee como del país del perfil.
19. **Sexo asignado al nacer: «Femenino» y «Masculino».** Las dos en una cuadrícula de 2, en el alta y en «Sobre mí».
    `Sex` conserva `'undisclosed'` para leer los perfiles que ya lo tienen: se ve sin elegir y no obliga a cambiarlo al
    editar otro dato de «Sobre mí». En el alta sigue siendo obligatorio.

Las decisiones 20 a 28 salen de la segunda prueba en el celular (11-12, update OTA de la sección 8) y del lienzo
«Ajustes finales de Perfil», aprobado por Alina el 11-12.

20. **Una regla por tipo de campo (`shared/domain/limits.ts`).** Cada campo toma de una sola tabla su largo máximo
    (`maxLength` nativo), los caracteres que acepta (lo demás no entra al escribir, sin error) y su teclado. El rango se
    valida al guardar. Referencias: E.164 (15 dígitos), RFC 3696 (correo de 254) y Material 3 (contador si hay límite
    largo).

    | Tipo | Campos | Acepta | Máximo |
    |---|---|---|---|
    | Nombre de persona | nombres, apellidos, nombre y apellido del contacto, nombre del especialista | letras con tilde, ü y ñ, espacio, apóstrofo, guion y punto («Dra.»); empieza con letra; sin números ni dos espacios seguidos | 40 |
    | Correo | acceso, «Tu correo» | sin espacios, en minúsculas | 254 |
    | Nombre corto | enfermedad, síntoma propio, alergia, especialidad | letras, números, espacio y `- ( ) / , .`; sin emojis ni dos espacios | 40 |
    | Nombre de cirugía | cirugía | como el nombre corto | 60 |
    | Palabra suelta | «Otra opción» de lesiones, buscar en listas | como el nombre corto | 30 |
    | Nota | nota del día | texto libre, con emojis; sin líneas vacías seguidas; contador «45/500» | 500 |
    | Año | diagnóstico, cirugía | dígitos | 4 |
    | Talla | talla | dígitos, entero, de 40 a 250 | 3 |
    | Peso | peso | hasta 3 enteros, una coma y 2 decimales; el punto pasa a coma; de 2 a 300 | 6 («999,99») |
    | Minutos | minutos en la luz | dígitos, de 0 a 720 | 3 |
    | Celular | especialista, contactos | dígitos según el país (decisión 18) | 7 a 11 |

    Fuera de la nota, el contador aparece solo cuando faltan 5 o menos para el límite, con «Máximo {n} letras.».
21. **El año dice qué está mal.** Para el año del diagnóstico y el de la cirugía, en el alta y en Perfil, bajo el campo:
    - vacío: «Falta: el año» (en la cirugía, «Falta: el año de la cirugía», solo con mes);
    - con menos de 4 números: «Escribe el año con 4 números.»;
    - después de este año: «Ese año todavía no llega. Escribe {año actual} o antes.»;
    - antes de nacer: «Escribe {año de nacimiento} o después: el año en que naciste.».

    Sale al salir del campo o al tocar «Continuar» o «Guardar», no mientras se escribe. En el pie del alta, un año escrito
    que no vale dice «Revisa: año del diagnóstico», y «Falta: …» queda para el vacío. El año actual sale del reloj.
22. **La ayuda de una fila va debajo, siempre visible.** `Tooltip` sale: su burbuja clara brillaba más que los datos en
    oscuro y le quitaba ancho a la fila. La fila queda como las demás, con su valor a la derecha, y debajo va un `Hint`
    (nivel 1 de la decisión 16) con el ícono «i» al lado del texto. Solo se usaba en «Última hospitalización».
23. **«Mi salud», segunda vuelta.**
    - «¿Cómo se confirmó?»: solo «Bioquímica» y «Genética», de varias opciones (`checkbox`), con «Puedes elegir las
      dos.», como en el alta. Ajustadas: se acomodan en la fila y bajan si no caben, sin partir palabras. Lo guardado
      como «las dos» se ve con las dos marcadas.
    - El año y «No lo recuerdo» comparten la fila también en la tarjeta: el campo pide menos ancho.
    - «Cambiar» el tipo pasa a botón de texto, como «Editar».
    - El especialista va en un recuadro con el título «Especialista» y la papelera en la misma fila. Tiene «Nombre»,
      «Especialidad (opcional)» y «Celular». Para guardarlo basta el nombre o el celular. `Specialist` suma
      `specialty?`, y lo guardado antes se lee sin especialidad.
    - En la cirugía, «Mes (opcional)» lleva la etiqueta siempre arriba del campo, para caber en media fila.
    - Las archivadas van plegadas bajo la fila «Archivadas (n)», que no aparece sin archivadas. Abiertas, cada una se ve
      como las activas, con su punto atenuado, y su «Más opciones» ofrece «Restaurar».
24. **«Celulares» muestra solo los que tienen la sesión abierta.** El cerrado sigue en el servidor con `closedAt` (el
    celular perdido lo necesita para borrarse), pero no se lista. Así, un celular que se cerró y vuelve a entrar con otro
    identificador sale una sola vez. Se descartó reabrir el mismo identificador en el servidor: un celular perdido que
    aún tiene su sesión podría reabrirse solo.
25. **Cerrar sesión y borrar la cuenta, lejos uno del otro.** «Cerrar sesión» va en su grupo «Sesión», con ícono de salida
    y «Tus datos se quedan en la nube y en este celular.». Al final de la página, separada por 40 dp, la fila plegable
    «Más opciones de la cuenta» guarda «Borrar mi cuenta» (ícono de papelera, en rojo, con «Borra tus datos de este
    celular y de la nube. No se puede deshacer.»), que abre el diálogo de siempre. Se pliega al salir de Perfil.
26. **«Privacidad y términos» dice qué y cuándo.** Una fila: «Política de privacidad y términos de uso», debajo «Versión
    {versionLabel}» (hoy «provisional · diciembre de 2026») y «Los aceptaste el {día} de {mes} de {año}», con «Leer».
27. **«(opcional)» siempre igual.** Los componentes compartidos (pregunta, campo y lista) llevan la prop `optional`, que
    pone «(opcional)» junto al título, un punto más chico y en `onSurfaceVariant`, y TalkBack lo lee «{título},
    opcional». Nunca debajo del campo, que es para ayuda y errores, ni junto a `*`. Si toda una sección es opcional, se
    dice una vez arriba. Cambian «Distrito» (alta y «Sobre mí»), «Mes» de la cirugía, la nota del día, «Especialidad» y
    las preguntas de «Para urgencias».
28. **Espacio, segunda vuelta.** El tema suma `space.screenTop` (16, arriba de cada pantalla: el alta tenía 6, el acceso
    28 y las pestañas 8 o 12) y `space.section` (24, entre secciones). Una hoja deja 16 entre su subtítulo y el primer
    campo, igual que la regla de la decisión 17. Lo demás sigue la auditoría del lienzo: campos seguidos a 12, títulos
    de sección a 8 de su contenido, errores a 4 de su grupo, y filas de dos líneas con 8 arriba y abajo.

## Risks / Trade-offs

- **[La clave de las fotos vive en Firestore]** Quien tenga acceso de administrador al proyecto podría leer la clave y las
  fotos. → Aceptado en V1: Storage por sí solo no revela nada, y las reglas protegen la clave. Una clave guardada en
  Android Keystore con respaldo queda como mejora, y se dice en la documentación.
- **[Pasar 23 archivos al tema y a los componentes de Material 3]** → Es un cambio mecánico, hecho archivo por archivo
  con sus tests en verde. Primero se hacen los componentes con sus tests, y después cada pantalla. Las pantallas se
  revisan en los dos modos en Chrome y en el celular.
- **[Cambian los tests del alta y del registro]** → Los que dependían de `Segmented`, de la etiqueta arriba del campo o
  del `Toast` se ajustan al rol y al nombre. Ningún texto de las specs cambia por eso.
- **[El selector de fecha es nativo]** → Sin la APK nueva no se abre. El doble deja escribir la fecha en Expo Go, en web
  y en los tests.
- **[`clearPersistence` exige Firestore detenido]** → Se llama después de `terminate()`, y después se recarga la app con
  `Updates.reloadAsync()`. En Expo Go y en web no se borra la caché, y lo cubre el doble.
- **[Borrado a medias]** → El servicio es idempotente y la app ofrece «Intentar otra vez». Nada local se borra hasta el
  200.
- **[Módulos nativos nuevos, `@react-native-firebase/storage` y `@react-native-community/datetimepicker`]** → Hace falta
  una APK nueva, una sola para los dos, con el permiso de Alina. Lo demás llega por OTA.
- **[Una foto que sube mientras se revoca]** → Revocar primero vacía la cola y marca la revocación. Una subida en curso
  que termina después se borra en el mismo barrido.

## Migration Plan

- Los perfiles guardados no tienen los campos nuevos, que son opcionales y se leen como «Sin añadir».
- Las fotos existentes tienen `inCloud` ausente, que se lee como `false`. Al dar el consentimiento, se suben todas las que
  están en el celular.
- Los celulares crean su documento la primera vez que abren la versión nueva.
- Los teléfonos guardados sin código se leen como del país del perfil, y se guardan con código la próxima vez que se
  edita su panel (decisión 18).
- Un sexo `'undisclosed'` guardado se queda así hasta que la persona elija otro (decisión 19).
- Un especialista guardado sin especialidad se lee igual, y un texto guardado más largo que su nuevo límite se muestra
  entero: el límite solo frena lo que se escribe (decisiones 20 y 23).
- **Orden del despliegue:**
  1. reglas de Firestore y de Storage;
  2. el servicio;
  3. la APK.
- **Vuelta atrás:** volver a la APK anterior. Las reglas nuevas solo agregan restricciones sobre colecciones nuevas, salvo
  la de los días con un celular cerrado, que no afecta a quien no cerró nada.

## Open Questions

- Ninguna. La paleta oscura, Material 3 y los colores se aprobaron en el lienzo el 09-12.
