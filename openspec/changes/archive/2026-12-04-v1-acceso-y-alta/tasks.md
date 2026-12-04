## 1. Plataforma: copia en la nube, país y textos legales

- [x] 1.1 Crear el contrato `CloudSync` (`src/platform/cloud-sync.ts`), su doble en memoria y el adaptador `cloud-sync.firestore.ts` (`disableNetwork`/`enableNetwork`). Guardar la elección en `KeyValue` (`sync.enabled`, falso por defecto). Verificar con un test del doble que empieza apagado y recuerda la elección; `npm run verify` en verde.
- [x] 1.2 En `src/platform/services.tsx`, apagar la red de Firestore antes de crear los demás servicios salvo que `sync.enabled` sea verdadero, y exponer `cloudSync` en `Services` y en `createMemoryServices`. Verificar con un test que, sin autorización, el doble de `LocalDb` no recibe ninguna subida (`goOnline` no sube nada).
- [x] 1.3 Ampliar `ContentSource` con `country()` (`CountryProfile`: código, edad mínima, nombres de los niveles y el árbol de divisiones) y `legalTexts()` (versión, política y términos). Verificar que `tsc` compila y que el doble devuelve Perú con edad mínima 18.
- [x] 1.4 Agregar el catálogo oficial de ubigeo de Perú (departamento, provincia y distrito) como archivo de datos en `src/platform/synthetic/`, con fuente (INEI o RENIEC), URL y fecha en su cabecera. Verificar con un test que tiene 25 departamentos y que cada provincia y distrito apunta a un padre existente.
- [x] 1.5 Agregar los textos legales provisionales al doble de contenido, con la versión `0-provisional` y el rótulo «Texto provisional, pendiente de revisión legal». Verificar con un test que la versión empieza por `0-provisional`.

## 2. Perfil real en lugar del sintético

- [x] 2.1 Definir en `src/shared/domain/profile.ts` el documento del perfil: datos personales, división territorial, porfiria (tipo o familia, año o «no lo recuerda», prueba), otras enfermedades, términos aceptados (versión y fecha) y copia autorizada (fecha o nulo). Verificar que `tsc` compila.
- [x] 2.2 Rehacer `src/features/access-profile/` para observar `patients/{uid}` en `LocalDb`, exponer el estado (`cargando`, `sin alta`, `lista`) y guardar una copia del tipo en `KeyValue` para `useProfile`, sin AIP por defecto. Verificar con tests que, sin documento, el estado es «sin alta» y que, con documento, `useProfile` devuelve su tipo.
- [x] 2.3 Ajustar los tests del registro diario (`use-daily-log.test.tsx`, `log-screen.test.tsx`) para que creen un perfil completo con el doble en vez de depender del AIP sintético. Verificar que los tests del registro siguen en verde.

## 3. Reglas puras del alta

- [x] 3.1 `src/features/onboarding/age.ts`: mayor de edad según la edad mínima del país y la fecha local de hoy, con los casos del día del cumpleaños y del 29 de febrero. Verificar con tests.
- [x] 3.2 `src/features/onboarding/birth-date.ts`: leer y validar `DD/MM/AAAA` (fechas inexistentes, futuras y vacías). Verificar con tests.
- [x] 3.3 `src/features/onboarding/diagnosis.ts`: el año, entre el de nacimiento y el actual, o «no lo recuerdo». Verificar con tests.
- [x] 3.4 `src/features/onboarding/missing.ts`: la lista ordenada de lo que falta en cada paso, con las etiquetas de «Falta: …». Verificar con tests de los dos pasos (paciente o cuidador, con o sin diagnóstico).
- [x] 3.5 `src/features/onboarding/build-profile.ts`: el documento final a partir del borrador, con la familia general cuando no hay diagnóstico. Verificar con tests (AIP con año, AIP sin año, sin diagnóstico cutáneo).

## 4. Alta: ViewModels y pantallas

- [x] 4.1 `src/features/onboarding/onboarding-draft-store.ts`: el borrador en `KeyValue` (`onboarding.draft`, paso y respuestas). Verificar con un test que sobrevive a cerrar y reabrir.
- [x] 4.2 `src/shared/ui/select-field.tsx`: lista en un modal, con búsqueda y filas de 48 px, accesible. Verificar con un test de pantalla que filtra y elige.
- [x] 4.3 `use-about-you.ts` y `about-you-screen.tsx`: para quién es la app (con el aviso de cuidador, sin «Continuar»), los datos personales, el sexo segmentado, las listas encadenadas del país, el aviso de menor de edad sin tono de error, «Falta: …» que lleva al campo y la línea de la tarjeta. Verificar con tests del ViewModel y de la pantalla según los escenarios de la spec `onboarding`.
- [x] 4.4 `use-your-porphyria.ts` y `your-porphyria-screen.tsx`: con o sin diagnóstico, el tipo agrupado en agudas y cutáneas, el año o «No lo recuerdo», la prueba (bioquímica, genética o ambas), la familia sin diagnóstico y las otras enfermedades con «Agregar otra». Verificar con tests según la spec.
- [x] 4.5 `use-accept-terms.ts` y la hoja `accept-terms-screen.tsx`: los textos, «Acepto» y la casilla sin marcar de la copia en la nube con su aviso. Al aceptar, se escribe un solo documento `patients/{uid}`, se activa `CloudSync` solo si se marcó la casilla y se borra el borrador. Verificar con tests: sin la casilla no se sube nada; con la casilla se registra la fecha y se sube; sin aceptar no termina.
- [x] 4.6 Volver a pedir la aceptación cuando cambie la versión de `legalTexts()`. Verificar con un test (versión 1 aceptada y versión 2 disponible: el estado vuelve a pedir términos).

## 5. Acceso completo

- [x] 5.1 Agregar a `sign-in-screen.tsx` la línea bajo «Continuar con Google» y el aviso «Al continuar aceptas la política de privacidad y los términos», con enlaces a la ruta modal `legal` (solo lectura, desde `legalTexts()`). Verificar con un test de pantalla.
- [x] 5.2 Crear `src/app/legal.tsx` (modal) y `src/features/legal/` (o una pantalla en `onboarding`) para leer los textos. Verificar que se abre con y sin sesión.

## 6. Rutas por estado

- [x] 6.1 En `src/app/_layout.tsx`, la protección por tres estados (sin sesión, sin alta, lista), con la pantalla de carga mientras se lee el perfil. Rutas del alta: `src/app/onboarding/about-you.tsx`, `your-porphyria.tsx` y `terms.tsx`, que retoman el paso guardado. Verificar con un test de navegación (`expo-router/testing-library`) para los tres estados y para retomar el alta.
- [x] 6.2 Quitar el perfil sintético por defecto de `createMemoryServices` en modo de demostración (el web y Expo Go pasan por el alta) y mantener una opción explícita para los tests. Verificar que `npm run verify` sigue en verde.

## 7. Documentación

- [x] 7.1 Actualizar RF-07 y CU-01 en `docs/01-analisis-de-sistema/`: el grupo sanguíneo, las alergias y las cirugías se piden en la tarjeta de urgencias la primera vez que se abre, no en el alta (D160 del prototipo). Antes, revisar `git diff` por la sesión de Codex y editar solo esas secciones, siguiendo la Guía de documentación. Verificar que no quedan contradicciones con `grep` por «grupo sanguíneo» en `docs/01`.
- [x] 7.2 Avisar a la sesión de diagramas si algún diagrama muestra el alta con esos datos. Verificar su respuesta.

## 8. Verificación integral

- [x] 8.1 `npm run verify` y `npx expo-doctor` en verde, y `npx expo prebuild --platform android` sin errores.
- [x] 8.2 Prueba en el teléfono con la APK preview de EAS:
  - entrar con Google;
  - entrar con el enlace por correo en el mismo teléfono;
  - el alta completa sin copia en la nube: comprobar en la consola de Firestore que no aparece `patients/{uid}`;
  - repetir con la copia activada y ver el documento.

  Anotar el resultado. El 03-12 Google funcionó y el enlace abrió el navegador («Site Not Found»), que se resuelve en la sección 10. La prueba se repite en la 10.3 con la APK nueva.

  Revisado en la consola el 03-12: en Authentication hay un usuario con Google y otro con Google y enlace por correo, y los dos tienen `patients/{uid}` con `cloudCopyAuthorizedAt`. El caso sin copia (que no aparezca `patients/{uid}`) no se ve en la consola, porque no hay ningún usuario sin la copia.

## 9. Aspecto del prototipo (decisión 9 del diseño)

- [x] 9.1 Tema y letras.
  - Instalar con `npx expo install` `expo-font`, `@expo-google-fonts/inter`, `@expo-google-fonts/josefin-sans`, `expo-image` y `@expo/vector-icons`.
  - Rehacer `src/shared/ui/theme.ts` con `colors` (los tokens del prototipo, más los del registro diario), `type` (roles), `radii` y `shadow`.
  - Cargar las letras con `useFonts` en `src/app/_layout.tsx`, durante la pantalla de carga.
  - Copiar un Porphy de `porphyria-navigator-vista-staging/assets/porphy-svg/` a `tecnologia/app/assets/porphy/`.
  - Verificar: `tsc` y los tests en verde.
- [x] 9.2 Componentes de `src/shared/ui/`.
  - Al estilo del prototipo: `Button` (primario, secundario y de texto), `TextField` (etiqueta arriba, `*`, «opcional», ayuda y foco de 2 px), `Segmented`, `Chips` en píldora, `MissingLine` y `Note`.
  - Nuevos: `RoleCard`, `CheckRow`, `StepBar`, `StickyFooter` y `BackButton`.
  - `SelectField`, con el aspecto de los campos.
  - Verificar: los tests de `select-field` y uno de `StepBar` (el `accessibilityLabel` «Paso 1 de 2»).
- [x] 9.3 Acceso (`sign-in-screen.tsx`, `complete-sign-in-screen.tsx`): el orden y los textos de la spec `sign-in`, con Porphy, el botón blanco de Google con la «G» y «Revisa tu correo». Verificar: actualizar `sign-in-screen.test.tsx` con el orden y los textos.
- [x] 9.4 Alta (`about-you-screen.tsx`, `your-porphyria-screen.tsx`).
  - La barra de pasos, el título y el subtítulo, y la tarjeta de rol con la fila de cuidador.
  - Nombres y apellidos en dos columnas.
  - El pie fijo con «Falta: …» y «Continuar» desactivado según `aboutYouStatus` y `yourPorphyriaMissing`, y «Atrás» en el paso 2.
  - Verificar: `onboarding.test.tsx` en verde, con el caso de «Continuar» desactivado.
- [x] 9.5 Hoja de términos.
  - `accept-terms-screen.tsx`, `legal-screen.tsx` y `renew-terms` como hoja inferior.
  - «Acepto» se habilita al llegar a 8 px o menos del final, y entonces se lee «Llegaste al final.».
  - «Ahora no» cierra la hoja; en modo lectura, solo «Cerrar».
  - La casilla de la copia en la nube va en una `CheckRow`.
  - Verificar con tests: «Acepto» desactivado hasta el final; aceptar sin la casilla no sube nada; con la casilla se registra la fecha.
- [x] 9.6 `npm run verify`, `npx expo-doctor` y `npx expo prebuild --platform android` sin errores. Revisar con la letra del sistema al máximo, sin textos cortados. Con el permiso de Alina, una APK preview nueva con EAS.
  04-12: CI verde (verify y expo-doctor 20/20); Alina lo revisó con la letra al máximo y nada se corta.

## 10. El enlace por correo abre la app (decisión 10 del diseño)

- [x] 10.1 Crear `tecnologia/hosting/` con:
  - `firebase.json` (sin ignorar `.well-known`);
  - `.firebaserc` con `porphyapp-latam`;
  - `public/.well-known/assetlinks.json`, con el paquete y las SHA-256 de EAS y de depuración;
  - `public/index.html`, en español.

  Verificar que `assetlinks.json` es JSON válido.
- [x] 10.2 Alina publica con `npx firebase-tools login` y `npx firebase-tools deploy --only hosting`, desde `tecnologia/hosting`. Verificar que `https://porphyapp-latam.firebaseapp.com/.well-known/assetlinks.json` responde 200 con JSON, y la API Digital Asset Links.
- [x] 10.3 Reinstalar la APK y comprobar que el enlace abre PorphyApp, no Chrome. Hecho el 03-12: la app se abre, pero no completa el acceso (sección 11). La 8.2 queda abierta.

## 11. Completar el acceso con el enlace (decisión 11 del diseño)

- [x] 11.1 El enlace llega entero a la pantalla que lo completa.
  - En `src/features/sign-in/`, un buzón en memoria (`pending-link.ts`, con `put`/`take`). `+native-intent` guarda ahí el enlace completo y redirige a `/sign-in-complete`, sin el enlace en la URL.
  - `CompleteSignInScreen` toma el enlace del buzón. Si no hay ninguno, lo hace del parámetro, solo por compatibilidad.
  - Verificar con un test de `renderRouter`: un enlace real, `/__/auth/links?link=<acción codificada con oobCode y mode=signIn>`, llega idéntico a `completeEmailLink` en el arranque en frío y con la app abierta.
- [x] 11.2 En `session.firebase.ts`, si la URL es `/__/auth/links?link=…`, usar el enlace interno (`/__/auth/action?…`) para `isSignInWithEmailLink` y `signInWithEmailLink`. Pasar la regla a una función pura en `src/platform/` con su test (envoltorio, enlace directo y URL ajena).
- [x] 11.3 Pantalla «Entrando…» con el aspecto del prototipo:
  - Porphy, «Entrando…», «Estamos confirmando tu enlace.» y un indicador índigo, sin título «Entrar» en la cabecera.
  - Los estados de correo faltante y de fallo, con los componentes de la sección 9.
  - Al tener sesión, el layout lleva solo al alta, sin botón.
  - Verificar con un test de navegación: de `sign-in-complete`, con un resultado `signedIn`, se pasa a «Sobre ti».
- [x] 11.4 Aviso «Entraste con {correo}» en «Sobre ti»:
  - `SessionUser` suma `email`, solo en memoria; el adaptador lo toma de Firebase y no lo escribe en ningún lado.
  - El aviso va en una `Note` lavanda con ✓ arriba del paso 1. Con Google se usa el mismo texto con el correo de Google.
  - Verificar con un test de pantalla.
- [x] 11.5 `npm run verify` en verde. Con el permiso de Alina, la APK nueva con el workflow de EAS, junto con la 9.6. Repetir la 8.2: el enlace entra al alta, y aparece un usuario con correo en Firebase Authentication. Marcar la 8.2.

## 12. Ajustes de la revisión con /impeccable (decisión 12 del diseño)

- [x] 12.1 «Acepto» con estado y error: try/finally y `error` en `use-accept-terms.ts`; «Guardando…» en el botón; si falla `cloudSync.enable()`, aviso calmo y el alta termina igual. Verificar con un test: `enable` que falla no deja `busy` en verdadero y el perfil queda guardado.
- [x] 12.2 Casilla de la copia fija: bloque `pinned` en `legal-sheet.tsx`, fuera del `ScrollView`. Verificar con un test de pantalla que la casilla se ve sin desplazar.
- [x] 12.3 «Falta» corto: `missingLine` con hasta 3 faltantes y «y N más». Verificar con tests de `missing.ts`.
- [x] 12.4 «Falta» lleva a cualquier campo: posiciones por `onLayout`, `scrollTo` y apertura del `SelectField` desde fuera. Verificar con un test de pantalla que tocar «Falta» con el departamento pendiente abre su lista.
- [x] 12.5 «Sí» primero en todas las preguntas de sí o no (`your-porphyria-screen.tsx`).
- [x] 12.6 Letra: texto legal con `type.body`; «Llegaste al final.» y «de UPA Latinoamérica» en 12 px como mínimo. Revisar con `grep` que no queda `fontSize: 11` en las pantallas del change.
- [x] 12.7 Distrito opcional: `requiredLevels` en `CountryProfile` (2 en Perú), `aboutYouStatus` y `buildProfile` con distrito vacío, y la etiqueta «opcional» en la pantalla. Verificar con tests (con y sin distrito).
- [x] 12.8 Versión legible: `versionLabel` en `LegalTexts` y en el doble de contenido («provisional · diciembre de 2026»), mostrada en la hoja. Verificar con un test.
- [x] 12.9 Nombres y apellidos en una columna.
- [x] 12.10 RF-06 en `docs/01-analisis-de-sistema/03-requisitos-funcionales.md` (y CU-01 si nombra el distrito como obligatorio): el distrito pasa a opcional. Antes, leer la Guía de documentación y revisar `git diff` por la sesión de Codex; editar solo esas líneas.
- [x] 12.11 `npm run verify` en verde. Los cambios son solo de JavaScript: llegan como OTA a la APK nueva (workflow de EAS, con el permiso de Alina).

## 13. El enlace en el arranque en frío y textos simples (decisión 13 del diseño)

- [x] 13.1 `AppShell` y `RootNavigator` montan siempre el `Stack`: las letras cargan sin bloquear, y mientras carga el perfil no se reemplaza el navegador por un spinner.
- [x] 13.2 `src/app-shell.test.tsx`: arranque en frío desde el enlace con `useFonts` sin cargar. El enlace llega a `completeEmailLink` y la app pasa a «Sobre ti». Fallaba antes del arreglo.
- [x] 13.3 Textos simples en las pantallas, en `missing.ts`, en `use-sign-in.ts`, en las specs y en los tests (tabla del plan del 03-12). La edad mínima del aviso sale del país.
- [x] 13.4 `npm run verify` en verde. Con el permiso de Alina, la OTA con el workflow de EAS.
- [x] 13.5 Alina crea Firestore (`southamerica-west1`, modo de producción, regla provisional de solo dueño).
- [x] 13.6 Repetir la 8.2 en el celular, con `adb logcat`: el enlace entra al alta, el usuario con correo aparece en Authentication, y `patients/{uid}` aparece solo con la copia en la nube.
- [x] 13.7a Textos elegidos por Alina el 03-12 (segunda vuelta): se mantienen «¿Quién usará la app?», «Alguien que cuido», «Reenviar el enlace», «Usar otro correo», «Tu acompañante para la porfiria», «Aguda (hepática)» / «Cutánea», «Si tienes dudas, pregúntale a tu médico.» y «Necesitas tener 18 años o más.»; cambian el aviso de cuidador, la ayuda bajo el correo, el texto tras enviar, la línea de Google, la pregunta sin diagnóstico, la ayuda de la hoja y la casilla sin marcar. La opción de paciente queda «Yo soy el usuario».
- [x] 13.7b Letras embebidas en la APK (plugin `expo-font`): los botones ya no se cortan («Reenviar el…»). `useFonts` queda solo para la web.
- [x] 13.7c Registro temporal `[enlace]` (`features/sign-in/trace.ts`) para encontrar dónde se pierde el enlace en el celular. Quitarlo cuando el enlace funcione.
