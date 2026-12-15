## Why

Con G1 a G5, la persona entra, registra su día y cuida su perfil, pero la app todavía no la ayuda en una emergencia, no
lleva sus tratamientos ni le avisa de nada, y no tiene la información de su tipo ni la comunidad. La pestaña «Cuidados»
solo dice «Aquí vas a tener tus tratamientos y recordatorios.».

Es S3, el único change del Sprint 3 del plan de entrega (`entregables/plan-sprint-2-y-3.md`, sección 2.2): todas las
pantallas que quedan de la primera versión. Va antes del cierre R2, para medir la app completa.

## What Changes

Los bloques siguen el orden del plan. Si el tiempo no alcanza, se recorta desde el final: Comunidad, el widget y la
información. El bloque 0 va primero y no se recorta.

### Bloque 0 · Ajustes del alta y Perfil tras la prueba del 11-12

Alina probó la APK de G5 (ya archivado) y eligió los ajustes en el lienzo «Ajustes del alta y Perfil · 11-12».

- **Rellenar sin volver atrás, en toda la app.**
  - Una barra sobre el teclado con «‹», «›» y «Listo», como en iOS, y la tecla «Siguiente».
  - El campo con el foco queda a la vista.
  - Al elegir una píldora o una lista, la pantalla baja a la pregunta siguiente.
  - Vale en el acceso, el alta, los editores de Perfil, las hojas del registro y los formularios nuevos de S3.
- **Fecha de nacimiento en casillas «Día», «Mes» y «Año».** Reemplaza el selector de Android, que en modo oscuro casi
  no se leía y salía en inglés. Es igual en el alta y en «Sobre mí».
- **Perfil más compacto.**
  - «Sobre mí» pasa a ser una tarjeta con las iniciales, el nombre y una línea de datos.
  - «Mi salud», «Para urgencias» y «App y cuenta» se vuelven un acordeón: cada uno plegado con su resumen, y uno abierto
    a la vez.
- **«Mi salud» igual que «Tu porfiria».**
  - El año con «No recuerdo» en una fila.
  - Debajo, «Bioquímica» y «Genética» en dos columnas del mismo ancho.
  - «No lo recuerdo» pasa a «No recuerdo» en toda la app, para que quepa en una línea.
- **Final de «App y cuenta».**
  - Primero «Más opciones de la cuenta» y, como lo último, «Cerrar sesión», sin el título «Sesión», con 24 dp y una
    línea entre los dos.
  - Sale de todos lados la línea «Tus datos se quedan en la nube y en este celular.».
- **Botones de texto alineados.** «Editar», «Leer» y los demás terminan en el mismo borde que los datos.

### Bloque A · Urgencias y fármacos (prioridad alta)

- **Tarjeta de urgencias (RF-29, HU18, HU20, HU22 en parte, CU-10).** Una pantalla que se abre sin conexión, con:
  - los datos: nombre, fecha de nacimiento, tipo, diagnóstico, grupo sanguíneo, alergias, especialista y contactos;
  - «Historial médico»: otras enfermedades, cirugías y la última hospitalización (la marcada con «Me quedé en el
    hospital»);
  - «Del registro»: lo último registrado, sin ánimo, notas ni periodo, y la última toma de cada tratamiento, nunca un
    «No lo tomé»;
  - las filas vacías dicen «Aún no añadido»;
  - la guía de la hemina, solo en las agudas con diagnóstico confirmado.
- **Formulario de la primera vez.** La primera vez que se abre la tarjeta sin grupo sanguíneo ni alergias, pide eso y
  los contactos con el mismo editor de «Para urgencias» de Perfil, con «Guardar» y «Ver mi tarjeta igual».
- **Botón de emergencia (RF-27, HU21, CU-11).**
  - Explica qué va a hacer y pide confirmar.
  - Con la confirmación, abre la llamada al número del país (106 en Perú) y un mensaje para los contactos.
  - Nada sale sin la confirmación, y se puede cancelar. La tarjeta ofrece también el 116 y el 105, con la misma
    confirmación.
  - Los números vienen del perfil del país (ADR-007), no del código.
- **Compartir la tarjeta (RF-46, CU-12).** Vista previa; luego PDF o correo armados en el celular y sin conexión. El
  correo lo envía la persona. Sin diagnóstico confirmado, el asunto no nombra un tipo.
- **Llevarse todo el registro (RF-28, RF-18 exportación, HU24 en parte, CU-12 1a).** Un archivo con:
  - los días;
  - los campos propios;
  - las fotos;
  - las otras enfermedades, también las archivadas;
  - los tratamientos con sus tomas.

  Se genera en el celular y lo guarda o comparte la persona.
- **La tarjeta en el Inicio (CU-04 4b).** Si hoy registró un dolor de 6 a 10, urgencias o una hospitalización, la
  tarjeta sube al primer lugar del Inicio. Si no, va en su propia fila debajo de «Hoy».
- **Consulta de fármacos (RF-30, HU23, CU-13).**
  - Solo para los tipos agudos.
  - Antes de la primera búsqueda se marcan las tres frases. Se vuelven a pedir si cambian las frases o la versión de la
    lista.
  - Busca sin conexión y muestra las clases tal como las publica la lista, con su versión.
  - Nada de lo buscado sale del celular.

### Bloque B · Cuidados y avisos (prioridad alta)

- **Cuidados (RF-25, HU16, HU17, CU-09).** La pestaña lista los tratamientos. Cada tratamiento tiene:
  - clase, dosis, vía y pauta;
  - estado: «Activo», «En conversación con mi médico» o «Detenido»;
  - «Para»: la porfiria o una de las otras enfermedades;
  - «Empecé el» y, si está detenido, «Dejé el».
- **Anotar una toma (HU08 tomas).**
  - La respuesta depende de la clase: «Sí, lo tomé»/«No lo tomé», «Sí, hecho»/«Esta vez no» o «Sí»/«Hoy no».
  - En los de «según necesidad», «Tomé una dosis» y luego «Tomé otra dosis», con la hora.
  - Se anota desde Cuidados y desde el registro del día.
  - Tras 30 días sin tomas, pregunta una vez «¿Lo sigues tomando?», sin reproche.
- **Recordatorios en el celular (RF-25, RF-35, RF-36, CU-16).**
  - Son notificaciones locales que llegan sin conexión y no nombran la enfermedad.
  - «Mis avisos» enciende y apaga cada tipo por separado:
    - recordatorios de tratamiento;
    - «Preguntarme si sigo con un tratamiento»;
    - recordatorio de registrar el día;
    - eventos.
  - Muestra lo programado para los próximos 7 días, con un máximo de 3 avisos por día.
- **Avisos sobre mis registros (RF-20, RF-21, HU14, CU-07).**
  - La persona crea «Avísame si llevo N días con <síntoma> X o más».
  - El aviso dice lo que pasó («Llevas 4 días con dolor abdominal 5 o más»), sin interpretar ni recomendar.
- **Aviso de corrección (RF-42).**
  - Cuando se corrige un contenido que se aplica a su tipo, la app lo muestra al abrirse, aunque todos los avisos estén
    apagados, con qué cambió.
  - Sin FCM, como fija el plan.
  - Nada en el servidor registra qué leyó cada persona.
- **Actualización obligatoria (RF-45, CU-23) e interruptor remoto (RNF-11).**
  - Una configuración en Firestore puede exigir una versión mínima. La app no deja seguir y dice qué se corrigió.
  - La misma configuración puede apagar funciones (vídeos, comunidad, widget, fármacos) sin publicar una versión. Lo
    apagado desaparece sin dejar botones que no llevan a nada.
- **Widget de Android (RF-50, HU08, CU-24).**
  - Dice «Registrado hoy» o «Registrar hoy» y el total de días registrados.
  - Al tocarlo se abre el registro de hoy.
  - No muestra síntomas, valores ni el nombre de la porfiria (RNF-20).

### Bloque C · Información y comunidad (prioridad media)

- **Mi porfiria (RF-11, HU03, HU05, CU-15).**
  - Muestra solo los textos que declaran el tipo de la persona; sin diagnóstico, los de su familia, rotulados como tales.
  - Cada texto lleva su fuente, la fecha de su última revisión y un acceso a porfiria.lat.
- **Vídeos (RF-44, HU04).** El vídeo del tipo se ve dentro de la app; la pantalla avisa que necesita conexión.
- **Biblioteca y especialistas (RF-33).** Abren porfiria.lat dentro de la app, sin ningún dato de la persona en la
  dirección.
- **Comunidad y eventos (RF-31, RF-32, HU25 en parte, CU-14).**
  - Se ven los eventos abiertos a todos y los del grupo del tipo de la persona.
  - Para apuntarse, primero ve qué datos se envían y confirma.
  - **Sustituto aprobado el 11-12-2026:** la inscripción queda en Firestore con su fecha y el celular ofrece «Añadir a
    mi calendario» con un archivo `.ics` que no nombra el tipo. No se manda correo.
- **Opinar (RF-34, CU-21).** Desde Comunidad: qué le falta o qué no entiende, si acompaña su tipo, «Enviar» y la
  confirmación.

### Base común

- Contratos nuevos en `platform/`, cada uno con su adaptador y su doble en memoria:
  - notificaciones locales;
  - documentos (PDF, compartir y correo);
  - teléfono (llamar y mensaje);
  - navegador dentro de la app;
  - configuración remota;
  - datos de la app (versión);
  - widget.
- El contenido sintético crece con:
  - la información por tipo y la guía de la hemina;
  - la lista de fármacos;
  - los vídeos y los eventos;
  - los números de emergencia del país.

  Nunca lleva texto clínico real (RNF-10).
- Reglas de Firestore para la inscripción a eventos, la opinión, la configuración remota y las correcciones.
- **Estética del prototipo en cada pantalla.** Cada pantalla de S3 se arma desde su plantilla del prototipo aprobado, con
  sus colores, sus íconos de lo que representan y las imágenes de Porphy:
  - el Inicio con Porphy en su escenario de día o de noche, su globo y sus poses, y los accesos en lista;
  - la tarjeta con los datos para quien atiende arriba y la ayuda fija abajo;
  - Cuidados con la lista y las tarjetas de tratamiento del prototipo;
  - los fármacos;
  - los avisos en tarjetas con aire;
  - Mi porfiria, Comunidad y el widget.

- **Ajustes del 15-12, tras probar la compilación de desarrollo:** límites por vía en las tomas «según necesidad», una fila
  por tratamiento en el registro, la tarjeta que lleva a Perfil para las cirugías y el especialista, los enlaces reales
  de porfiria.lat y el nombre «Porfirias Unidas Latinoamérica», la luz con su dirección por defecto, la barra del
  teclado en Perfil, el rótulo fijo con ejemplo, los síntomas propios alineados y más espacio arriba en el alta.

## Capabilities

### New Capabilities

- `emergency-card`: la tarjeta de urgencias, su formulario de la primera vez, el botón de emergencia y compartir la
  tarjeta en PDF o por correo.
- `record-export`: llevarse todo el registro en un archivo generado en el celular.
- `drug-lookup`: la consulta de fármacos con las tres frases, sin conexión y sin respuesta propia.
- `care`: la pestaña Cuidados, los tratamientos, sus tomas y la pregunta de los 30 días.
- `notifications`: «Mis avisos», los recordatorios locales, lo programado con su máximo diario, los avisos sobre mis
  registros y el aviso de corrección.
- `app-update`: la versión mínima obligatoria y las funciones que se apagan desde la configuración remota.
- `log-widget`: el widget de Android del registro diario.
- `my-porphyria`: la información del tipo con su fuente y su fecha, los vídeos y los accesos a porfiria.lat.
- `community`: los eventos, apuntarse con vista previa de los datos y opinar sobre la app.

### Modified Capabilities

- `home`: la tarjeta de urgencias en el Inicio (arriba tras una crisis, CU-04 4b), el escenario de Porphy del prototipo,
  el próximo tratamiento y la toma del día en «Hoy» para los agudos, los accesos a fármacos, Mi porfiria y Comunidad, y
  la pestaña «Cuidados» deja de ser mínima.
- `daily-log`: el registro del día muestra las tomas de hoy y deja anotarlas; al guardar, revisa los avisos sobre los
  registros y actualiza el widget.
- `firestore-rules`: colecciones nuevas fuera de `patients/{uid}` (`event-signups`, `feedback`, `app-config`,
  `corrections`), con su forma y sus permisos.
- `appearance`: rellenar sin volver atrás en toda la app, la fecha de nacimiento en casillas y los botones de texto
  alineados con los datos.
- `onboarding`: «Sobre ti» de corrido con la fecha en casillas, y «No recuerdo».
- `profile`: «Sobre mí» como tarjeta y los otros tres paneles en acordeón; «Mi salud» como «Tu porfiria».
- `account`: «Más opciones de la cuenta» antes de «Cerrar sesión», que queda al final sin título ni la línea de los
  datos.

## Impact

- **Código:** `features/` nuevas: `emergency-card`, `record-export`, `drugs`, `notifications`, `app-update`, `widget`,
  `my-porphyria` y `community`. `care` crece de una pantalla vacía a la funcionalidad completa, y cambian `home` y
  `daily-log`. Para el bloque 0 cambian `shared/ui` (un `Form` común, la fecha y las píldoras), `profile` y
  `onboarding`. Rutas nuevas en `src/app/` y una fila «Mis avisos» en «App y cuenta» de Perfil.
- **Datos:** `patients/{uid}/treatments/{id}` y sus tomas, y `patients/{uid}/alerts/{id}`; las reglas actuales ya cubren
  estas subcolecciones. Son colecciones nuevas fuera de la persona y van con tests de reglas.
- **Dependencias nativas nuevas:** `expo-notifications`, `expo-print`, `expo-sharing`, `expo-mail-composer`,
  `expo-web-browser`, `expo-video`, `expo-application`, `react-native-android-widget`, y
  `react-native-keyboard-controller` con `react-native-reanimated` para el teclado, y `expo-linear-gradient` para el
  escenario de Porphy del Inicio. En JavaScript, `fflate` para el
  archivo de exportación. Las nativas exigen una APK nueva: una actualización OTA no las lleva.
- **Servicios:** no hay endpoints nuevos en Cloud Run. Las reglas se despliegan a `porphyapp-latam`.
- **Depende de** `v1-perfil-y-cuenta` (G5): el editor de «Para urgencias», el modelo `PatientProfile` y la spec `home`
  modificada. G5 se archiva antes que este change.

## Lo que queda fuera

- La tarjeta con el celular bloqueado (RF-26, HU19) y el acceso rápido del sistema a la tarjeta.
- Modo cuidador (HU12), patrones (RF-49, HU13) y análisis de laboratorio (HU15).
- iOS: el widget y todo lo nativo se prueban solo en Android.
- FCM y avisos enviados por el servidor: la corrección se muestra dentro de la app.
- El correo de confirmación de un evento: se sustituye por el `.ics` local (decisión del 11-12-2026).
- El paquete de contenido firmado (ADR-004), la consola de contenido (RF-39 a RF-41) y los textos clínicos reales. Se
  usa contenido sintético, escrito y mostrado como el definitivo, sin rótulos de muestra en las pantallas.
- Adjuntar documentos o análisis al PDF de la tarjeta y la ubicación en el mensaje a los contactos (la app solo usa la
  ubicación aproximada, ADR-005).
- Lo que es de EE. UU. en el prototipo: 911, «Mostrar en la pantalla bloqueada», el pronóstico UV en los avisos y
  «Research».
- De la tarjeta del prototipo: «Importar PDF» de laboratorio y la sección «Si necesitas una cirugía», que espera el
  contenido del consejo científico. Del Inicio: «Resultados de laboratorio» y «Tendencias».
- Medir la app con k6 y la cobertura: van en R2.
