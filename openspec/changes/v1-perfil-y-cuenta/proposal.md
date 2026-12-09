## Why

Hoy la pestaña «Perfil» solo muestra el nombre, el tipo con «Cambiar» y «Cerrar sesión». La persona no puede:
- corregir sus datos (RF-10);
- completar lo que pide la tarjeta de urgencias (RF-07);
- cambiar a modo oscuro (RF-37);
- decidir si sus fotos tienen una copia en la nube (RF-47);
- quitar el acceso a un celular perdido (RF-09);
- borrar su cuenta (RF-08), que la ley de datos personales exige.

Es el grupo G5, el último de pantallas del Sprint 2 del plan de entrega (`entregables/plan-sprint-2-y-3.md`), antes del
cierre R2. Suma los dos servicios REST que el Sprint 2 promete en Cloud Run.

## What Changes

- **«Mi perfil» completo (`profile`).** Son cuatro paneles, en este orden: Sobre mí, Mi salud, Para urgencias y App y
  cuenta.
  - Cada panel muestra filas de etiqueta y valor, con «Sin añadir» cuando falta un dato.
  - Se edita un panel a la vez, con «Editar», «Guardar» y «Cancelar».
  - Un campo obligatorio no puede quedar vacío, y la fecha de nacimiento sigue la regla de mayoría de edad del alta.
- **Toda la app con Material 3.** Lo aprobó Alina el 09-12 en el lienzo «Propuesta: Mi perfil y cuenta».
  - La barra de pestañas lleva una píldora detrás del ícono activo.
  - Los componentes compartidos pasan a Material 3: campo con contorno y la etiqueta dentro, chips de filtro y de
    entrada, botones conectados, interruptor, ítem de lista con menú, snackbar, tooltip y diálogo con progreso.
  - Nada tocable mide menos de 48 dp, y ningún estado se comunica solo con el color.
  - Se quedan las esquinas originales (12 en campos y botones, 16 en tarjetas, 28 en hojas y diálogos, píldora en
    chips), la paleta índigo y las letras: Josefin Sans en títulos e Inter en el resto.
  - El alta, el Inicio, el Registro y la Luz toman los mismos componentes, sin rediseñar sus pantallas.
- **La fecha de nacimiento** se elige con el selector de fecha de Material 3, que abre listo para escribirla con el
  teclado. Es igual en el alta y en Perfil.
- **Los colores de las otras enfermedades** cambian a seis tonos parejos que pasan 3:1 en claro y en oscuro.
  «Mantequilla» pasa a llamarse «Miel», y el selector muestra el nombre de cada color.
- **Mi salud (RF-04, RF-07, RF-10):**
  - la porfiria, con cómo se confirmó y el año. Su «Cambiar» abre la hoja que ya existe;
  - las otras enfermedades: añadir, cambiar el nombre y el color, archivar y restaurar, sin perder lo anotado. Son las
    mismas que usa el registro;
  - la historia médica: cirugías previas (nombre, y mes y año opcionales, nunca mes sin año) y la última hospitalización,
    de solo lectura, que se toma del registro;
  - el especialista.
- **Sobre mí (RF-10):** nombres, apellidos, fecha de nacimiento, sexo, y país con la dirección. Son los mismos datos y
  reglas del alta.
- **Para urgencias (RF-07, RF-10):**
  - grupo sanguíneo, alergias, talla y peso en cm y kg, y hasta tres contactos de confianza;
  - un aviso dice «Salen en tu tarjeta de urgencias.»;
  - esta versión no exige el grupo sanguíneo ni las alergias: eso lo pide la tarjeta la primera vez que se abre, en S3-A,
    con este mismo editor.
- **App y cuenta:**
  - **Apariencia (RF-37, HU27):** «Sistema», «Claro» y «Oscuro», en botones conectados. Toda la app cambia con una
    paleta oscura nueva, derivada del índigo del prototipo y repartida en los roles de color de Material 3. La elección
    se conserva.
  - **Copia en la nube (EQ-02, HU26):** encenderla o apagarla después del alta. Al apagarla, nada nuevo sale del celular.
  - **Fotos en la nube (RF-47, CU-05 4a, CU-17 2b):**
    - un consentimiento propio, aparte y revocable, que guarda la versión del texto y la fecha;
    - con el consentimiento, cada foto se cifra en el celular y sube a Cloud Storage;
    - en un celular nuevo, las fotos bajan y se descifran;
    - al revocarlo, las copias de la nube se borran y las del celular se quedan;
    - sin consentimiento, la app sigue avisando que las fotos no viajan.
  - **Celulares (RF-09, CU-17):**
    - la lista de los celulares con sesión, con «Este celular» y la última vez activo;
    - «Cerrar sesión» en un celular anterior. Al abrirse con conexión, ese celular sale de la cuenta y borra los datos que
      tenía.
  - **Privacidad:** releer la política y los términos con la fecha en que se aceptaron.
  - **«Borrar mi cuenta» (RF-08, CU-18):**
    - un aviso de que no se puede deshacer y la confirmación;
    - el servicio borra al momento todos los datos de Firestore, las fotos de Cloud Storage y la cuenta de Identity
      Platform;
    - el celular borra lo suyo y vuelve al acceso con «Tu cuenta se borró.».
  - «Cerrar sesión» en este celular sigue igual.
- **Servicios nuevos en `tecnologia/servicios`, en Cloud Run y con el token de Identity Platform:**
  - `POST /v1/cuenta/borrado` borra los datos de la persona y su cuenta;
  - `POST /v1/sesiones/cerrar-anteriores` cierra los otros celulares de la cuenta, o el que se indique. Solo el servidor
    puede marcar un celular como cerrado.
  - Los dos quedan descritos en `openapi.yaml`.

## Capabilities

### New Capabilities
- `profile`: «Mi perfil»: sus cuatro paneles, la edición por panel y sus reglas, las otras enfermedades, la historia médica
  y los datos para urgencias.
- `appearance`: el modo claro u oscuro de toda la app: seguir al teléfono o fijar uno, y conservar la elección. También
  los controles iguales y accesibles en toda la app.
- `account`: la copia en la nube después del alta, los celulares con sesión y cerrar los anteriores, y borrar la cuenta.
- `photo-backup`: el consentimiento de las fotos en la nube, el cifrado en el celular, la subida, la bajada en otro
  celular y el borrado al revocarlo.
- `account-service`: los dos servicios REST nuevos, `POST /v1/cuenta/borrado` y `POST /v1/sesiones/cerrar-anteriores`.

### Modified Capabilities
- `home`:
  - «Cuidados y Perfil mínimos» deja de describir Perfil, que pasa a la spec `profile`. La tarjeta del tipo y «Cambiar»
    siguen igual;
  - en «Pestañas de la app», la pestaña activa lleva una píldora detrás del ícono.
- `daily-log`: «Fotos dentro de la app» deja de decir que las fotos nunca salen del celular. Con el consentimiento de las
  fotos se guarda también una copia cifrada en la nube, y «Foto en otro celular» se descarga si hay copia.
- `firestore-rules`:
  - los documentos de los celulares (`patients/{uid}/devices/{deviceId}`), donde el campo de cierre solo lo escribe el
    servidor;
  - la clave de las fotos (`patients/{uid}/keys/photos`);
  - las reglas de Cloud Storage para `photos/{uid}/…`, solo para la persona dueña.

## Impact

- **App (`tecnologia/app`):**
  - `features/profile` pasa a «Mi perfil» completo, con un ViewModel y reglas puras por panel;
  - `features/access-profile` gana el guardado de la edición;
  - `features/daily-log` expone las otras enfermedades por su `index.ts`;
  - `shared/ui/theme.ts` pasa de colores fijos a dos paletas con los roles de Material 3 y un hook (`useTheme`). Todas
    las pantallas que hoy importan `colors` (unas 23) pasan a leer el tema;
  - `shared/ui` gana los componentes de Material 3, y el alta, el Inicio, el Registro, la Luz y el acceso pasan a usarlos.
    `Segmented` y `Toast` se reemplazan por los botones conectados y el snackbar;
  - `shared/domain/profile.ts` gana los datos de urgencias y el especialista;
  - contratos nuevos en `platform/`: `PhotoBackup` (Cloud Storage y cifrado), `AccountService` (HTTP) y `Devices`, con
    sus dobles;
  - `Session` gana `deleteLocalData()`.
- **Dependencias:**
  - `@react-native-firebase/storage` y `@react-native-community/datetimepicker`, dos módulos nativos que piden una **APK
    nueva** (la misma para los dos);
  - `@noble/ciphers` (AES-GCM en JavaScript).
- **Firebase:** Cloud Storage del proyecto `porphyapp-latam` en `southamerica-west1`, con `storage.rules` en
  `tecnologia/firebase` y sus tests en el emulador. `firestore.rules` gana los celulares y la clave.
- **Servicios:** dos rutas nuevas en `tecnologia/servicios`, con `firebase-admin` para Firestore (`recursiveDelete`),
  Storage y Auth (`deleteUser`), tests con `supertest` y `openapi.yaml` actualizado. Se vuelve a desplegar en Cloud Run con
  el permiso de Alina.
- **Requisitos:**
  - RF-04 (la tarjeta ya hecha), RF-07, RF-08, RF-09, RF-10, RF-37 y RF-47;
  - RNF-02 (las fotos cifradas en el celular);
  - HU26 y HU27;
  - CU-03, CU-05 4a, CU-17, CU-18, CU-22 y CU-25;
  - EQ-02 y EQ-05.
- **Plan:** grupo G5, Sprint 2.
- **Depende de** `v1-registro-completo`, ya archivado: las otras enfermedades, las lesiones con fotos y la hoja «Cambiar tu
  tipo».

## Fuera de este change

- **El correo al terminar el borrado (RF-08):** el borrado es inmediato y la app lo confirma en pantalla. Sustituye al
  correo en esta versión, como el contenido sintético sustituye al paquete firmado.
- **Revocar el acceso con Apple:** V1 es solo Android.
- **Ofrecer exportar el registro antes de borrar la cuenta (CU-18 2a):** llega con la exportación, en S3-A.
- **La tarjeta de urgencias:** la tarjeta misma, que pida el grupo sanguíneo y las alergias la primera vez, y que suba en
  el Inicio. Van en S3-A, que reusa el editor de «Para urgencias».
- **«Recordatorios» y «Mis avisos»:** van en S3-B.
- **«Mis documentos»** y el almacenamiento de PDF.
- **«Registrar mi ciclo»:** sigue fuera de V1.
- **«Enviar informes de fallos»** y la cuenta de demostración.
- **El borrado por inactividad a los dos años (RNF-09).**
- **Talla en pies y peso en libras:** Perú usa cm y kg.
- **Que un celular cerrado no pueda leer mientras sigue sin conexión:** RF-09 lo acepta. Se cierra la próxima vez que se
  abre con conexión.
