## Why

El registro de hoy es una lista simple de campos de un solo día: no se parece al prototipo, no deja ver ni corregir días
pasados, no trae los campos que RF-16 pide para cada tipo y no deja crear campos propios. El registro es la función que la
mayoría elegiría si tuviera que quedarse con una sola (HU08). Es el grupo G4 del Sprint 2 del plan de entrega
(`entregables/plan-sprint-2-y-3.md`), y sigue a G3 (Navegación e Inicio).

## What Changes

- **Pantalla «Registro» con el aspecto del prototipo (`log`)**, en este orden:
  - la tira de la semana, que se desliza por semanas hasta un año atrás, y el botón del mes;
  - el título del día elegido («Hoy» o la fecha) y «Volver a hoy» cuando no es hoy;
  - las marcas del día: «Urgencias u hospital» y «Periodo»;
  - «¿Cómo te sientes?», con cinco caras, «Ansiedad» y «Añadir un sentimiento»;
  - «Luz de hoy», solo en los tipos cutáneos;
  - «¿Tuviste síntomas hoy?», con «Sin síntomas» y «Sí, algunos», que abre los campos;
  - la barra de guardado de G2, sin cambios.
- **Calendario y días pasados (RF-15, RF-19, HU09):**
  - un mes por hoja, hasta 11 meses atrás, con la leyenda;
  - tocar un día lo abre para registrarlo o corregirlo;
  - los días futuros no se pueden elegir.
- **Color del día (RF-19):** el mismo cálculo y la misma leyenda en los once perfiles: «Bajo» (1–2), «Medio» (3–5),
  «Alto» (6–10, en rojo), «Otros síntomas», «Sin síntomas» y sin color si no hay registro. Urgencias y hospital llevan su
  propio ícono y no cambian el color.
- **Campos según el tipo (RF-16, HU07, HU11 en parte):**
  - porfirias agudas: dolor abdominal de 0 a 10, color de la orina y cansancio;
  - EPP y XLP: tiempo en la luz, protección, si la luz fue directa o por un vidrio, intensidad del ardor y señales de
    aviso, con menos de 5 minutos como opción;
  - CEP, PCT, HEP y la familia cutánea: tiempo en la luz, protección y dolor en la piel;
  - las sugerencias de cada tipo en «Añadir un síntoma».
- **Campos propios (RF-17, RF-18):**
  - se crean con un nombre, de 0 a 10 o de sí o no, para todos los días o solo para el día elegido;
  - vuelven al día siguiente y en otro celular, porque se guardan con la cuenta;
  - desde su hoja se renombran sin perder datos, se quitan del registro diario (lo anotado se queda) o se borran con todo
    su historial;
  - la misma hoja muestra el historial: los días en que se anotó y el valor de cada uno.
- **Marcas del día (RF-14, HU08):**
  - «Urgencias u hospital» abre «Fui a urgencias» y «Me quedé en el hospital»; ninguna cambia el color del día;
  - «Periodo» marca con un toque que ese día hubo menstruación, sin seguimiento del ciclo. No aparece si en el alta se
    eligió el sexo masculino.
- **Responder «Sin síntomas» en el registro** pasa a ser parte del día y se guarda con «Guardar». El toque único del Inicio,
  con «Deshacer», sigue igual.

## Capabilities

### New Capabilities
- `daily-log`: la pantalla «Registro»: los bloques y su orden, los campos de cada tipo y sus sugerencias, el ánimo, la luz,
  las marcas del día, la tira de la semana, el calendario del mes y su leyenda, los días pasados y los campos propios con
  su historial.

### Modified Capabilities
Ninguna. El guardado y sus estados (`daily-log-sync`) no cambian: un día pasado se guarda igual que el de hoy.

## Impact

- **App (`tecnologia/app`):**
  - `src/features/daily-log`: pantalla nueva por bloques, tira de la semana, hoja del mes, hojas de «Añadir un síntoma» y
    del campo propio, un store nuevo de campos propios y reglas puras nuevas (nivel del día, historial);
  - `src/shared/domain/profile.ts`: tipos de campo nuevos (de opciones y color de la orina) y el campo propio con su
    bloque y su día;
  - `src/features/access-profile`: los campos propios dejan de leerse de la copia local del perfil;
  - `src/platform/synthetic/content.ts` y el contrato `ContentSource`: los campos y las sugerencias de cada tipo, y la
    tarjeta de la luz;
  - `src/shared/ui/theme.ts`: los tonos del calendario del prototipo y los colores de la orina.
- **Firestore:** colección nueva `patients/{uid}/fields/{code}`. Las reglas actuales ya la cubren (solo la persona dueña).
- **Sin módulos nativos nuevos:** se publica como actualización OTA, sin APK nueva.
- **Depende de** `v1-navegacion-e-inicio` (las pestañas y el Inicio), que tiene que estar aplicado antes.
- **Requisitos:** RF-14 (en parte), RF-15, RF-16, RF-17, RF-18 (el historial), RF-19, HU07, HU08, HU09, HU11 (en parte),
  CU-04 (1a, 2a, 3a y 3b), ADR-001 y ADR-002. Grupo G4, Sprint 2.

## Fuera de este change

- Las lesiones y los episodios de piel con fotos y seguimiento (RF-14 en parte, RF-22, RF-23, CU-05): grupo G9.
- Los bloques de otras enfermedades en el registro (RF-17 en parte, CU-03): grupo G5, con el perfil.
- La tarjeta de urgencias que sube al primer lugar del Inicio con dolor 6–10 o urgencias (CU-04 4b) y la última
  hospitalización en la tarjeta (RF-29): grupo G6.
- Incluir los campos propios en la exportación (RF-18): grupo G6, con la exportación.
- Las tomas de los tratamientos dentro del registro (HU08): grupo G8.
- Abrir el registro desde el widget: grupo G11.
- El seguimiento del ciclo, el temporizador de la luz, el alivio (HU11), las notas por campo y los patrones.
