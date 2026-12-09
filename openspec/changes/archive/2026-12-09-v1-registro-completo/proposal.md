## Why

El registro de hoy es una lista simple de campos de un solo día: no se parece al prototipo, no deja ver ni corregir días
pasados, no trae los campos que RF-16 pide para cada tipo y no deja crear campos propios. El registro es la función que la
mayoría elegiría si tuviera que quedarse con una sola (HU08). Es el grupo G4 del Sprint 2 del plan de entrega
(`entregables/plan-sprint-2-y-3.md`), y sigue a G3 (Navegación e Inicio).

## What Changes

- **Pantalla «Registro» con el aspecto del prototipo (`log`)**, en este orden:
  - «Registro» y el botón del mes;
  - la fecha del día elegido y su título («Hoy», «Ayer» o «20 nov»), con «Volver a hoy» cuando no es hoy;
  - la tira de la semana, con las medidas del prototipo, que se desliza por semanas hasta un año atrás;
  - las marcas del día: «Urgencias u hospital» y «Periodo»;
  - «¿Cómo te sientes?», con cinco caras, y siempre a la vista «Ansiedad» y «Añadir un sentimiento»;
  - «Luz de hoy», solo en los tipos cutáneos;
  - la tarjeta de la porfiria: «¿Tuviste síntomas hoy?», las lesiones abiertas y, con «Sí, algunos», los campos;
  - una tarjeta por cada otra enfermedad y «Añadir una enfermedad»;
  - la barra de guardado, con un anillo de progreso y la hoja de días registrados al guardar.
- **Calendario y días pasados (RF-15, RF-19, HU09):**
  - un mes por hoja, hasta 11 meses atrás, con la leyenda;
  - tocar un día lo abre para registrarlo o corregirlo;
  - los días futuros no se pueden elegir.
- **Color del día (RF-19):** el mismo cálculo y la misma leyenda en los once perfiles, según cuántos síntomas se
  anotaron: «Pocos» (1–2), «Algunos» (3–4), «Muchos» (5 o más, en rojo), «Otros síntomas», «Sin síntomas» y sin color si
  no hay registro. La leyenda lo dice: «El color indica cuántos síntomas registraste». Urgencias y hospital llevan su
  propio ícono y no cambian el color.
- **Campos según el tipo (RF-16, HU07, HU11 en parte):**
  - porfirias agudas: dolor abdominal de 0 a 10, color de la orina y cansancio;
  - EPP y XLP: tiempo en la luz, protección, si la luz fue directa o por un vidrio, intensidad del ardor y señales de
    aviso, con menos de 5 minutos como opción;
  - CEP, PCT, HEP y la familia cutánea: tiempo en la luz, protección y dolor en la piel;
  - las sugerencias de cada tipo en «Añadir un síntoma».
- **Lesiones de la piel con fotos (RF-14, RF-22, RF-23, HU10, CU-05):** en VP, HCP, los tipos cutáneos y la familia
  cutánea:
  - una lesión nueva con foto, zona, cómo empezó y señales;
  - las lesiones abiertas siempre a la vista;
  - el seguimiento de cada día, con fotos y «Mejor», «Igual» o «Peor»;
  - cerrarla, borrarla con «Deshacer», y un visor de fotos que compara con la anterior;
  - las lesiones cerradas, con su lista y su hoja de solo lectura, desde la tarjeta de la porfiria;
  - las fotos se toman con la cámara dentro de la app y no van a la galería ni a la nube;
  - las palabras de cada tipo: EPP, XLP y la familia cutánea nunca ven «Ampollas nuevas».
- **Otras enfermedades en el registro (RF-07 en parte, RF-17):** una tarjeta por enfermedad, con su pregunta y sus
  síntomas propios; las del alta aparecen solas, y «Añadir una enfermedad» suma otras. No dan color al día.
- **Al guardar:** el anillo de progreso, los textos del botón del prototipo y una hoja con los días registrados, la
  próxima insignia (15, 50, 100 y 365) y, con urgencias u hospital, «Cuídate hoy» con la fila de la tarjeta de urgencias.
  Los estados de subida (`daily-log-sync`) no cambian.
- **Cambiar el tipo desde Perfil (RF-04, ajuste de la spec `home`):** una hoja en dos pasos con el diseño de Material 3
  de Alina. Primero se elige el tipo; después «¿Qué hacemos con lo que ya anotaste?», con «Conservar todo», «Borrar solo
  lo de tu tipo anterior» o «Borrar todo y empezar de cero», que pide confirmar en un diálogo. El aviso se va solo y la
  tarjeta ya no queda con «Listo, actualizamos tu tipo.».
- **Campos propios (RF-17, RF-18):**
  - se crean con un nombre, de 0 a 10 o de sí o no, para todos los días o solo para el día elegido;
  - vuelven al día siguiente y en otro celular, porque se guardan con la cuenta;
  - desde su hoja se renombran sin perder datos, se quitan del registro diario (lo anotado se queda) o se borran con todo
    su historial;
  - la misma hoja muestra el historial: los días en que se anotó y el valor de cada uno;
  - la misma hoja tiene una nota opcional para el día elegido;
  - llevan la etiqueta «Mío», «Solo hoy» o «Solo ese día».
- **Marcas del día (RF-14, HU08):**
  - «Urgencias u hospital» abre «Fui a urgencias» y «Me quedé en el hospital»; ninguna cambia el color del día;
  - «Periodo» marca con un toque que ese día hubo menstruación, sin seguimiento del ciclo. No aparece si en el alta se
    eligió el sexo masculino.
- **Responder «Sin síntomas» en el registro** pasa a ser parte del día y se guarda con «Guardar». El toque único del Inicio,
  con «Deshacer», sigue igual.

## Capabilities

### New Capabilities
- `daily-log`: la pantalla «Registro»: los bloques y su orden, los campos de cada tipo y sus sugerencias, el ánimo, la luz,
  las marcas del día, la tira de la semana, el calendario del mes y su leyenda, los días pasados, los campos propios con
  su historial, las lesiones de la piel con sus fotos, las otras enfermedades y la hoja al guardar.

### Modified Capabilities
- `home`: «Cambiar el tipo desde Perfil» deja de prometer que los días no se borran: la persona elige qué pasa con lo
  anotado, y la confirmación pasa a ser un aviso que se va solo.

Los estados del guardado (`daily-log-sync`) no cambian: un día pasado se guarda igual que el de hoy, y el anillo
y la hoja al guardar se suman sin quitar ningún estado.

## Impact

- **App (`tecnologia/app`):**
  - `src/features/daily-log`: pantalla nueva por bloques, tira de la semana, hoja del mes, hojas de «Añadir un síntoma» y
    del campo propio, un store nuevo de campos propios y reglas puras nuevas (nivel del día, historial);
  - `src/shared/domain/profile.ts`: tipos de campo nuevos (de opciones y color de la orina) y el campo propio con su
    bloque y su día;
  - `src/features/access-profile`: los campos propios dejan de leerse de la copia local del perfil;
  - `src/platform/synthetic/content.ts` y el contrato `ContentSource`: los campos y las sugerencias de cada tipo, y la
    tarjeta de la luz;
  - `src/shared/ui/theme.ts`: los tonos del calendario del prototipo y los colores de la orina;
  - `src/platform/camera.ts`: el contrato de la cámara y de los archivos de fotos, con su adaptador de Expo y un doble.
- **Firestore:** colecciones nuevas `patients/{uid}/fields/{code}`, `patients/{uid}/lesions/{id}` y
  `patients/{uid}/conditions/{id}`. Las reglas actuales ya las cubren (solo la persona dueña). Las fotos no van a
  Firestore: quedan en el celular.
- **Módulo nativo nuevo:** `expo-camera`, para tomar las fotos dentro de la app. Pide una **APK nueva** del perfil
  `preview`; después, el resto llega por actualización OTA.
- **Depende de** `v1-navegacion-e-inicio` (las pestañas y el Inicio), que tiene que estar aplicado antes.
- **Requisitos:** RF-07 (en parte), RF-14, RF-15, RF-16, RF-17, RF-18 (el historial), RF-19, RF-22, RF-23, HU07 a HU10,
  HU11 (en parte), CU-04 (1a, 2a, 3a y 3b), CU-05 (sin 4a), ADR-001 y ADR-002. Grupo G4, Sprint 2, con la parte del
  registro de G9.

## Fuera de este change

- El mapa del cuerpo (la pantalla de análisis del prototipo).
- La copia de las fotos en la nube con su consentimiento (RF-47, CU-05 4a): con la copia en la nube de G5.
- Editar las otras enfermedades desde Perfil y mostrarlas en la tarjeta: G5 y G6.
- La tarjeta de urgencias: que suba al primer lugar del Inicio con dolor 6–10 o urgencias (CU-04 4b), la última
  hospitalización (RF-29) y que la fila de la hoja al guardar la abra: grupo G6.
- Incluir los campos propios en la exportación (RF-18): grupo G6, con la exportación.
- Las tomas de los tratamientos dentro del registro (HU08): grupo G8.
- Abrir el registro desde el widget: grupo G11.
- El seguimiento del ciclo, el temporizador de la luz, el alivio (HU11), las notas de los campos del tipo y los patrones.
