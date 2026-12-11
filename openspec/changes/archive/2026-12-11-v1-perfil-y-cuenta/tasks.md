## 1. Servicios de la cuenta (`tecnologia/servicios`)

- [x] 1.1 Escribir el contrato `AccountAdmin` (`deleteAccount` y `closeDevices`), su doble en memoria y el adaptador de
  `firebase-admin`:
  - `recursiveDelete` de `patients/{uid}`;
  - `deleteFiles` de `photos/{uid}/`;
  - `deleteUser`, con `user-not-found` como ya borrado;
  - el cierre de celulares por lotes con `closedAt`.

  Verificar con tests del doble y `npm run typecheck`.
- [x] 1.2 Crear las rutas `POST /v1/cuenta/borrado` y `POST /v1/sesiones/cerrar-anteriores`, y conectarlas en
  `createApp`. Verificar con tests de `supertest` los casos 200, 400, 401 y 503, el reintento idempotente del borrado y
  que nunca se cierra el celular que llama.
- [x] 1.3 Describir las dos rutas en `openapi.yaml` (cuerpos, respuestas, errores y `bearerAuth`). Verificar que
  `npx @redocly/cli lint openapi.yaml` no da errores.

## 2. Reglas de Firestore y de Cloud Storage (`tecnologia/firebase`)

- [x] 2.1 Escribir en `firestore.rules` las reglas de los celulares:
  - `patients/{uid}/devices/{deviceId}`, sin `closedAt` desde la app y sin tocar un celular cerrado;
  - `keys/photos`, solo para la persona dueña;
  - un día con un `deviceId` cerrado se rechaza.

  Verificar con tests nuevos en `firestore.rules.test.js`, en verde junto con los 17 que ya existen.
- [x] 2.2 Crear `storage.rules` (`photos/{uid}/…`, solo la persona dueña, máximo 10 MB, `application/octet-stream`),
  sumar el emulador de Storage a `firebase.json` y crear `storage.rules.test.js`. Verificar con `npm test` y con el
  workflow de reglas, que ahora corre las dos suites.

## 3. Contratos de la plataforma (`tecnologia/app/src/platform`)

- [x] 3.1 Agregar a `Session` el método `deleteLocalData(notice)`:
  - el adaptador hace `signOut`, `terminate` y `clearPersistence` de Firestore, borra la carpeta `photos`, vacía MMKV
    salvo `appearance` y `access.notice`, y llama a `Updates.reloadAsync()`;
  - el doble vacía sus mapas.

  Verificar con un test del doble.
- [x] 3.2 Escribir el contrato `AccountService` (`deleteAccount` y `closeDevices`), su adaptador HTTP con token y tiempo
  máximo, y su doble. Verificar con un test del adaptador con `fetch` simulado: 200, 401, 503 y tiempo agotado.
- [x] 3.3 Escribir el contrato `Devices`:
  - `register`, que guarda el nombre y `lastActiveAt` como máximo una vez por hora;
  - `observeAll`;
  - `observeOwnClosed`.

  Escribir también su adaptador de Firestore y su doble. Verificar con tests del doble.
- [x] 3.4 Escribir el contrato `PhotoBackup`:
  - `ensureKey`, `upload`, `download`, `remove` y `wipeAll`;
  - el adaptador con `@noble/ciphers` (AES-256-GCM, `nonce || cifrado`), `expo-file-system` y
    `@react-native-firebase/storage`;
  - el doble.

  Instalar con `npx expo install @react-native-firebase/storage` y `npm i @noble/ciphers`. Verificar con tests:
  - el texto cifrado no es igual al original;
  - descifrar devuelve los mismos bytes;
  - una clave distinta falla.
- [x] 3.5 Registrar los contratos nuevos en `services.tsx` y en `services.memory.ts`. Verificar con los tests de pantalla
  que ya existen.

## 4. Modo oscuro y Material 3 (`shared/ui`)

- [x] 4.1 Proponer la paleta oscura en un lienzo, junto a la clara, con Inicio, Registro, calendario, Luz y Perfil, para
  que Alina la elija. Verificar con su elección anotada en `design.md` (aprobada el 09-12, tableros F y M5; decisión 4).
- [x] 4.2 Separar `theme.ts` en `lightColors` y `darkColors`, con los roles de Material 3 de la decisión 4 y las mismas
  claves. Escribir `ThemeProvider`, `useTheme()` y `makeStyles()`, y guardar la elección en `KeyValue` (`appearance`).
  Verificar con tests:
  - «Sistema» sigue a `useColorScheme`;
  - «Claro» y «Oscuro» mandan;
  - la elección se conserva;
  - `contrast.test.ts` exige 4,5:1 en el texto y 3:1 en los bordes de las dos paletas, y 3:1 en los seis colores de las
    enfermedades.
- [x] 4.3 Escribir los componentes de Material 3 de la decisión 12 en `shared/ui`: `TextField` con contorno y error en
  el campo, `ChoiceChips`, `InputChip`, `ConnectedButtons` (en lugar de `Segmented`), `SwitchRow`, `ListItem` con `Menu`,
  `Tooltip`, `Snackbar` (en lugar de `Toast`), `Dialog` con progreso, `BottomSheet`, `Button` y `Card`, con las esquinas
  de la app. Verificar con un test de cada uno: el área de 48 dp, el rol y el estado para TalkBack, y que el estado no
  depende solo del color.
- [x] 4.4 Escribir `BirthDateField` con `@react-native-community/datetimepicker` (`design="material"`,
  `initialInputMode="keyboard"`) y su doble para los tests y la web. Instalar con
  `npx expo install @react-native-community/datetimepicker`. Usarlo en el alta, con la regla de mayoría de edad de hoy.
  Verificar con los tests del alta («Menor de edad» y «Falta: …»).
- [x] 4.5 Pasar las pantallas a `makeStyles`, `useTheme` y los componentes de la 4.3: barra de pestañas (con la píldora
  detrás del ícono activo), Inicio, Luz, Registro y sus hojas, alta, acceso, Perfil y Cuidados. No se rediseña ninguna
  pantalla. Poner `userInterfaceStyle: 'automatic'` en `app.config.ts`, y hacer que la barra de estado y la de pestañas
  lean el tema. Verificar con los tests de cada pantalla tocada (ajustados al rol y al nombre donde usaban `Segmented` o
  el `Toast`), con el escenario «Abre la app» de `home` y con una revisión en Chrome en los dos modos.
- [x] 4.6 Cambiar los seis colores de las enfermedades a los de la decisión 14, con el nombre «Miel» para `butter`, y
  mover el selector a `shared/ui` como `ColorPicker` (botones con nombre, en dos filas de tres). Usarlo en «Añadir una
  enfermedad». Verificar con los tests del registro y del selector: cada color se anuncia con su nombre y su estado.

## 5. Mi perfil (`features/profile`)

- [x] 5.1 Escribir las reglas puras en `profile-rules.ts`:
  - obligatorios;
  - mayoría de edad, reusando la regla del alta;
  - cirugías: nombre de 80 como máximo y nunca mes sin año;
  - talla de 40 a 250 y peso de 2 a 300;
  - contactos con nombre y celular, tres como máximo.

  Sumar a `PatientProfile` los campos opcionales `emergency`, `specialist`, `surgeries`, `photoConsent` y
  `photoConsentRevokedAt`. Verificar con tests de cada regla.
- [x] 5.2 Crear el componente `Panel` (una `Card` con título, filas de etiqueta y valor con «Sin añadir», «Editar», y el
  editor en el mismo lugar con «Guardar» y «Cancelar») y `use-profile-screen.ts`, con los paneles en el orden Sobre mí, Mi
  salud, Para urgencias y App y cuenta, un panel en edición a la vez y la hoja del tipo que ya existe dentro de «Mi
  salud». Verificar con tests de pantalla de los escenarios «Ve su perfil», «Un panel a la vez»
  y «Cancelar descarta».
- [x] 5.3 Crear el panel «Sobre mí» (`use-about-panel.ts`), con «* Obligatorio», `BirthDateField` y el sexo en
  `ConnectedButtons`. Verificar con tests de los escenarios «Corrige su nombre», «Un nombre vacío no se guarda» y «Una
  fecha de menor de edad», y que el Inicio muestra el nombre nuevo.
- [x] 5.4 Crear el panel «Mi salud» (`use-health-panel.ts`): la porfiria con su prueba (`ChoiceChips`) y su año, las
  cirugías, el especialista con sus dos campos con etiqueta, y la última hospitalización desde `useLastHospitalStay()`
  (nuevo en `daily-log`), con su botón «i» y el `Tooltip`. Verificar con tests de los escenarios de la spec `profile`.
- [x] 5.5 Sumar a `condition-store.ts` `update`, `archive` y `restore`, y exportar `useConditions` desde
  `daily-log/index.ts`. Mostrar cada enfermedad como `ListItem`: tocarla abre la hoja «Editar», con «Se guarda como …» y
  el `ColorPicker`, y «Más opciones» ofrece «Archivar». Crear la lista «Archivadas». Verificar con tests de los
  escenarios «Cambia el color», «Archiva sin perder lo anotado» y «Un nombre repetido».
- [x] 5.6 Crear el panel «Para urgencias» (`use-emergency-panel.ts`), con el aviso «Salen en tu tarjeta de urgencias.», el
  grupo sanguíneo y las alergias en `ChoiceChips`, cada alergia como `InputChip` y hasta tres contactos, como un
  componente que S3-A pueda reusar. Verificar con tests de los escenarios «Agrega una alergia», «Un cuarto contacto» y
  «Una talla imposible».

## 6. App y cuenta

- [x] 6.1 Crear «Apariencia», con `ConnectedButtons` «Sistema», «Claro» y «Oscuro». Verificar con un test de pantalla
  que cambiar la opción cambia el tema al momento.
- [x] 6.2 Crear «Copia en la nube» con `SwitchRow`: los tres estados (con `useSyncState`), la autorización con su fecha
  al encenderla y el diálogo al apagarla, que deja el interruptor encendido con «Dejarla». Verificar con tests de los
  escenarios «Enciende la copia tarde» y «Apaga la copia».
- [x] 6.3 Crear «Fotos en la nube» con `SwitchRow`:
  - el interruptor, activo solo con la copia encendida;
  - la hoja del consentimiento, que guarda la versión y la fecha. El interruptor se enciende solo con «Acepto»;
  - la subida de las fotos que ya están;
  - el diálogo al revocar y el barrido;
  - la cola `photos.pending`.

  Verificar con tests del ViewModel y los dobles de los escenarios de la spec `photo-backup`, también «Ahora no».
- [x] 6.4 En el registro, usar `usePhotoBackup()`:
  - subir al tomar una foto;
  - marcar `inCloud`;
  - bajar al abrir una foto que no está, con «Cargando foto»;
  - borrar la copia al borrar una foto;
  - el aviso de la primera foto, solo sin consentimiento.

  Verificar con los tests de lesiones que ya existen y con los nuevos escenarios del delta `daily-log`.
- [x] 6.5 Crear «Celulares»: la lista con «Este celular» y la última vez activo, «Cerrar sesión» con su diálogo y el
  `Snackbar` sin conexión, con «Reintentar». Registrar el celular al abrir la app, y que un celular cerrado ejecute `deleteLocalData('closed')`.
  Verificar con tests de los escenarios «Cierra el celular perdido» y «Sin conexión».
- [x] 6.6 Crear «Privacidad y términos», con la fecha y «Leer» (reusa `legal`, sin «Acepto»), «Borrar mi cuenta», con su
  diálogo, «Borrando…» con progreso y sin cerrarse al tocar fuera, y el error con el título «No se borró tu cuenta», y «Cerrar sesión» al final. Hacer que el acceso muestre el aviso de `access.notice`.
  Verificar con tests de los escenarios «Borra su cuenta», «Sin conexión», «Cambia de idea» y «Relee los términos».
- [x] 6.7 Correr `npm run verify` en `tecnologia/app`, `npm test -- --coverage` en `tecnologia/servicios` y `npm test` en
  `tecnologia/firebase`. Verificar que los tres pasan en verde.

## 7. Despliegue y prueba en el celular

- [x] 7.1 Con el permiso de Alina:
  - crear el bucket de Cloud Storage en `southamerica-west1`;
  - desplegar las reglas de Firestore y de Storage;
  - dar a la cuenta de servicio de Cloud Run los roles de Firestore, Storage y Auth;
  - volver a desplegar el servicio.

  Comprobar con `curl` que las dos rutas responden 401 sin token.
- [x] 7.2 Con el permiso de Alina, y después de la sección 8, compilar una APK nueva con el workflow de EAS, porque
  `@react-native-firebase/storage` y `@react-native-community/datetimepicker` cambian el código nativo. La primera APK
  (09-12) mostró los problemas de forma que arregla la sección 8. Probar en el celular:
  - los cuatro paneles y editar cada uno, con la letra al máximo (EQ-05);
  - el selector de fecha en el alta y en «Sobre mí»;
  - TalkBack en Perfil, en el alta y en el registro: interruptores, chips, colores y errores con su nombre y su estado;
  - claro, oscuro y «Sistema»;
  - encender y apagar la copia en la nube;
  - las fotos en la nube y verlas en un segundo celular, y revocar;
  - cerrar la sesión del otro celular;
  - borrar una cuenta de prueba;
  - los ajustes de la sección 8: las píldoras, los avisos, el año del diagnóstico, el teléfono, las alergias, los
    colores y el acceso, en claro y en oscuro;
  - los de la sección 9: los límites de los campos, los avisos del año, la ayuda de la hospitalización, el especialista,
    las archivadas, «Celulares» tras volver a entrar, «Más opciones de la cuenta», los términos, «(opcional)» y el
    espacio de cada pantalla, en claro y en oscuro.

  Anotar el resultado, y marcar esta tarea solo cuando Alina confirme todas las pruebas.

  Resultado: Alina probó en su celular la actualización de la sección 9 (11-12) y dio el trabajo por terminado.

## 8. Ajustes tras la prueba en el celular (lienzo «Ajustes de Perfil tras la prueba»)

- [x] 8.1 Escribir `PillGroup` en `shared/ui` a partir de `OptionChips` de lesiones (decisión 15): ajustada y en
  cuadrícula, la elegida con borde de 2 y negrita, sin ✓, `radio` o `checkbox`, y la píldora punteada «+ Añadir …».
  Pasar a ella todos los usos de `ChoiceChips`, `ConnectedButtons` y `Chip` (el alta, Perfil, «Apariencia», lesiones) y
  borrar esos tres. Verificar con tests de `PillGroup` (rol, estado, ancho de las columnas) y los de pantalla.
- [x] 8.2 Escribir los avisos de la decisión 16: `Hint` (nivel 1), la línea de error de un grupo (nivel 2) y `Banner`
  (nivel 3), en claro y en oscuro. Pasar cada uso de `Note` a su nivel según la lista de la decisión 16 y borrar `Note`.
  Verificar con tests de pantalla que cada aviso se anuncia y que ninguno queda en la caja lila.
- [x] 8.3 Agregar `space` al tema con los valores de la decisión 17 y usarlo en las pantallas, empezando por los
  editores de Perfil, el alta y el acceso. Revisar en Chrome, en los dos modos, que ningún texto quede pegado a la
  etiqueta de un campo.
- [x] 8.4 Dejar el sexo en «Femenino» y «Masculino» en el alta y en «Sobre mí» (decisión 19): un `'undisclosed'`
  guardado se ve sin elegir y se guarda sin obligar a cambiarlo. Verificar con tests del alta y de «Sobre mí».
- [x] 8.5 En «Mi salud»: la prueba en tres columnas; el año y «No lo recuerdo» en una fila, sin texto de ayuda, con
  «Falta: año del diagnóstico» y el campo apagado al elegir «No lo recuerdo»; cirugías y especialista con «+ Añadir»,
  recuadro y papelera; «Mes (opcional)»; y «Revisa lo marcado arriba.» junto a «Guardar» apagado. Verificar con tests de
  pantalla.
- [x] 8.6 Escribir `shared/domain/phone.ts` con la tabla de la decisión 18 (largo por país, agrupar, guardar con código,
  leer un número sin código) y `PhoneField` con la hoja «Código de país». Usarlo en el especialista y en los contactos de
  urgencia, y que la tarjeta de urgencias muestre el número con su código. Verificar con tests puros de cada país y de
  pantalla: no deja escribir de más, «En Perú son 8 o 9 números.» y otro país.
- [x] 8.7 En «Para urgencias»: «Salen en tu tarjeta de urgencias. Todo es opcional.» como ayuda; el grupo sanguíneo en
  cuatro columnas con «No lo sé» a lo ancho; «No» y «Sí» en dos; y las alergias con «Añadir alergia», «¿Tienes otra?» y
  «+ Añadir otra alergia». Verificar con tests de pantalla, también el escenario «Una segunda alergia».
- [x] 8.8 Cambiar `ColorPicker` a los seis círculos de la decisión 14, con «Color: {nombre}» arriba, en «Añadir» y
  «Editar enfermedad». Verificar con tests de pantalla que cada círculo se anuncia con su nombre y su estado.
- [x] 8.9 En el acceso y en «Falta un paso», quitar el texto «Correo electrónico» y «Tu correo» de encima de su campo,
  para que el nombre salga una sola vez. Verificar con los tests del acceso.
- [x] 8.10 Correr `npm run verify` en `tecnologia/app`.

## 9. Ajustes finales (lienzo «Ajustes finales de Perfil», 11-12)

- [x] 9.1 Escribir `shared/domain/limits.ts` con la tabla de la decisión 20 (largo, filtro y teclado por tipo) y usarla
  en cada campo que se escribe: acceso, alta, «Sobre mí», «Mi salud», «Para urgencias», enfermedades, síntomas propios,
  lesiones, nota y minutos de luz. Agregar el contador a `TextField` (siempre en la nota; en los demás, a 5 del límite).
  Verificar con tests puros de cada regla («Ma4ría» → «María», «72.456» → «72,45», 720 minutos) y de pantalla del
  contador.
- [x] 9.2 Avisos del año (decisión 21) en el año del diagnóstico y de la cirugía, en el alta y en «Mi salud», con
  «Revisa: año del diagnóstico» en el pie del alta. Verificar con tests: 2100, un año antes de nacer, vacío, y que no
  sale mientras se escribe.
- [x] 9.3 Quitar `Tooltip` y poner la ayuda de «Última hospitalización» como `Hint` bajo la fila (decisión 22).
  Verificar con un test de pantalla que la ayuda se lee sin tocar nada y que la fila tiene su valor.
- [x] 9.4 «Mi salud» (decisión 23): la prueba en dos píldoras de varias opciones ajustadas, con «Puedes elegir las dos.»
  y lo guardado como «las dos» marcado en ambas; el año en una fila dentro de la tarjeta; «Cambiar» como botón de texto;
  el especialista con título, «Especialidad (opcional)» y «Celular» (`Specialist.specialty?`); y «Mes (opcional)» con
  la etiqueta arriba. Verificar con tests de pantalla y de reglas, también los escenarios «Las dos pruebas» y
  «Especialista con especialidad».
- [x] 9.5 Archivadas plegadas bajo «Archivadas (n)», con su punto atenuado y «Restaurar» en «Más opciones». Verificar
  con los escenarios «Archiva sin perder lo anotado» y «Restaura desde las archivadas».
- [x] 9.6 «Celulares» solo con los abiertos (decisión 24). Verificar con tests de la lista: un cerrado no sale, y el
  escenario «Vuelve a entrar en el mismo celular».
- [x] 9.7 Grupo «Sesión» con «Cerrar sesión» y su texto, y «Más opciones de la cuenta» plegable al final con «Borrar mi
  cuenta» (decisión 25), que se pliega al salir de Perfil. Verificar con tests de pantalla y el escenario «Borra su
  cuenta».
- [x] 9.8 La fila de «Privacidad y términos» con la versión y la fecha completa (decisión 26). Verificar con el escenario
  «Ve qué aceptó».
- [x] 9.9 Prop `optional` en la pregunta, el campo y la lista (decisión 27) y pasar a ella cada «opcional» de la app:
  «Distrito», «Mes», la nota, «Especialidad» y «Para urgencias». Verificar con tests de que se anuncia «{título},
  opcional» y que no queda ningún «opcional» suelto.
- [x] 9.10 Agregar `space.screenTop` y `space.section` al tema y corregir el espacio de cada pantalla según la auditoría
  del lienzo (decisión 28): alta, acceso, «Tu correo», hojas, Registro, lesiones, Luz de hoy, Perfil y términos.
  Verificar con los tests de pantalla que siguen en verde; la revisión visual va en la 7.2.
- [x] 9.11 Correr `npm run verify` en `tecnologia/app`.

