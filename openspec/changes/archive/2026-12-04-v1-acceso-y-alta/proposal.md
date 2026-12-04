## Why

PorphyApp todavía no tiene alta. El acceso con Google y con enlace por correo ya funciona en Android (sin commit),
pero después de entrar la app salta al registro con un perfil sintético de AIP. Sin alta no se pueden probar en el
teléfono ni el acceso ni el resto del sprint 2, y la app sincroniza con Firestore sin la autorización previa que exige
EQ-02. Es la primera funcionalidad del plan de entrega (`entregables/plan-sprint-2-y-3.md`, sprint 2, punto 2 del orden
de trabajo).

## What Changes

- **Acceso (RF-01, RC03, ADR-006):** se completa la pantalla según el prototipo (`auth`), en español. Lleva
  «Continuar con Google» con la línea que avisa de que Google sabrá que usa PorphyApp, y el enlace por correo con su
  paso «Revisa tu correo». También el aviso «Al continuar aceptas la política de privacidad y los términos», que
  abre los textos solo para leer. Lo que ya existe en `src/features/sign-in/` (sesión, pantallas, rutas protegidas
  y enlace del correo) se conserva y se ajusta.
- **Alta nueva en dos pasos, como el prototipo (`details`, D160), adaptada a LATAM:**
  1. **Sobre ti:** «¿Para quién es la app?» (paciente o cuidador). Con cuidador aparece un aviso de versión
     posterior y no se puede continuar (RF-05). Después: nombres, apellidos, fecha de nacimiento (mayor de edad
     según el país; si es menor, una explicación sin tono de error), sexo asignado al nacer y la dirección de Perú
     (departamento, provincia y distrito), todos obligatorios (RF-06).
  2. **Tu porfiria:** «¿Tienes un diagnóstico?». Con «Sí», el tipo (de los nueve), el año del diagnóstico o «No lo
     recuerdo», y cómo se confirmó (bioquímica, genética o ambas). Con «Todavía no», la familia aguda (hepática) o
     cutánea (RF-02, RF-03). Además, otras enfermedades, opcionales (HU02).
- **Política, términos y sincronización (RF-48, EQ-02, HU26):** al final del alta, la hoja «Política de
  privacidad y términos» pide aceptar, y es obligatorio: se guardan la versión y la fecha. En la misma hoja va
  una casilla aparte y **sin marcar**, «Guardar una copia en la nube para no perder tus datos». Sin ella, la app
  funciona solo en el teléfono: la red de Firestore queda apagada y se avisa de que, si se pierde el teléfono, se
  pierden los datos. La copia se puede activar después.
- Al terminar, la app abre el registro del día del tipo elegido. El perfil sintético desaparece.
- **Aspecto del prototipo (decisión de Alina del 03-12):** las pantallas de este change copian la estética de
  `concept-narrative.html` (`auth`, `details` y la hoja de términos):
  - el índigo de UPA, Josefin Sans para los títulos y botones, Inter para el resto;
  - los tamaños exactos del prototipo y sus controles: segmentados, tarjeta de rol, píldoras, la barra de pasos y el pie fijo;
  - en lugar de logo, Porphy, la mascota.

  La funcionalidad se adapta a LATAM: no hay Apple, ni cuenta de demostración, ni «Registrar mi ciclo», ni
  informes de fallos, y en vez de estado y ZIP se piden las divisiones del país. El tema crece solo con lo que
  usan estas pantallas.
- **El enlace por correo abre la app:** en la prueba del 03-12 el enlace abrió el navegador con «Site Not Found».
  Falta publicar en Firebase Hosting un sitio mínimo (`tecnologia/hosting/`) con
  `/.well-known/assetlinks.json` (el paquete y las SHA-256), para que Android verifique el dominio, y una
  página de respaldo en español.
- **Completar el acceso con el enlace:** con el Hosting publicado, el enlace abre la app, pero no entra. Expo
  Router decodificaba dos veces el enlace pasado como parámetro, y Firebase lo rechazaba. El enlace pasa ahora por un
  buzón en memoria, y el adaptador desenvuelve `/__/auth/links`. Al entrar, se ve «Entrando…» con Porphy, y la app
  pasa sola al alta, que muestra «Entraste con {correo}».
- **Ajustes de la revisión con /impeccable (03-12):** «Acepto» con estado y error, la casilla de la copia fija sobre
  los botones, «Falta» más corto y que lleva a cualquier campo, «Sí» siempre primero, letra mínima de 12 px y texto legal
  en 14 px, la versión legal legible y el distrito opcional (cambia RF-06).
- **El enlace se perdía en el arranque en frío y textos simples (03-12):** el layout ya no bloquea el navegador mientras
  cargan las letras o el perfil. Todos los textos visibles se reescriben claros y cortos. Firestore se crea en
  `southamerica-west1`.
- **Datos médicos de la tarjeta:** siguiendo el prototipo (D160), el grupo sanguíneo, las alergias y las cirugías
  **no** se piden en el alta: los pedirá la tarjeta de urgencias la primera vez que se abra (otro change). Por eso
  **cambian RF-07 y CU-01**, que hoy los piden en el alta. La documentación se ajusta en este change.

## Capabilities

### New Capabilities
- `sign-in`: entrar con Google o con enlace por correo en Android, completar el enlace en el mismo teléfono o en
  otro, rutas protegidas según la sesión, y los avisos de la pantalla de acceso.
- `onboarding`: el alta en dos pasos (para quién es, datos personales con la dirección por país, porfiria o familia
  sin diagnóstico, otras enfermedades), la aceptación de la política y los términos con su versión, y la
  autorización opcional de la copia en la nube, con su modo solo en el teléfono.

### Modified Capabilities
<!-- openspec/specs/ todavía no tiene specs: es el primer change del repo. -->

## Impact

- **Código (`tecnologia/app`):** `src/features/sign-in/` (se ajusta), `src/features/onboarding/` (nuevo),
  `src/features/access-profile/` (el perfil deja de ser sintético y se lee del alta), `src/shared/domain/` (perfil,
  país y reglas de edad), `src/platform/` (estado de la copia en la nube sobre `LocalDb`, catálogo de ubigeo de
  Perú en la configuración de país) y `src/app/` (rutas del alta y protección por tres estados: sin sesión, sin
  alta, lista).
- **Datos:** el perfil se guarda en `patients/{uid}/profile` dentro de la caché de Firestore. Solo sube si la
  persona autorizó la copia en la nube.
- **Dependencias:**
  - Se suman `expo-font`, `@expo-google-fonts/inter`, `@expo-google-fonts/josefin-sans`, `expo-image` (para el SVG de Porphy) y `@expo/vector-icons` (para los íconos Feather).
  - Como hay módulos nativos nuevos, hace falta una APK preview nueva.
  - El catálogo de ubigeo es un archivo de datos con fuente oficial (INEI).
- **Hosting (`tecnologia/hosting/`):** `firebase.json`, `.firebaserc`, `assetlinks.json` e `index.html`, sin
  secretos. Lo publica Alina con `firebase-tools`, que es una acción externa.
- **Documentación:** RF-07 y CU-01 (el grupo sanguíneo y las alergias pasan a la tarjeta), con un aviso a la sesión
  de diagramas si algún diagrama lo muestra.

## Fuera de este change

- iOS y «Continuar con Apple» (V1 solo en Android por ahora); volver a entrar con huella o rostro (RF-01, segunda
  parte), que irá en su propio change.
- La tarjeta de urgencias y su primer llenado (grupo sanguíneo, alergias, cirugías, contactos): otro change.
- «Mi perfil»: corregir el tipo (RF-04), editar los datos (RF-10), cerrar sesión y borrar la cuenta (RF-08).
- «Registrar mi ciclo» (D118): no está en los requisitos de LATAM para el alta.
- Recuperar la cuenta y cerrar el teléfono anterior (RF-09).
- Las reglas de seguridad de Firestore: van en el change del registro diario con Firestore.
