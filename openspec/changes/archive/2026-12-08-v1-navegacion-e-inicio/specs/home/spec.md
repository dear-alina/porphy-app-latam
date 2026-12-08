## Purpose

Lo primero que ve la persona al abrir la app: las pestañas para moverse y un Inicio con un dato útil del día, sin
contarle nunca días sin síntomas (RF-12, RNF-20).

## ADDED Requirements

### Requirement: Pestañas de la app
La app SHALL mostrar una barra inferior con cuatro pestañas, en este orden: «Inicio», «Registro», «Cuidados» y «Perfil»,
cada una con su ícono y su nombre en texto. La pestaña activa SHALL distinguirse por algo más que el color. Al abrir la
app con sesión y alta hechas, SHALL mostrarse «Inicio».

#### Scenario: Abre la app
- **GIVEN** una persona con sesión y alta hechas
- **WHEN** abre la app
- **THEN** ve el Inicio, con la barra «Inicio · Registro · Cuidados · Perfil» y «Inicio» marcada

#### Scenario: Cambia de pestaña
- **WHEN** toca «Registro»
- **THEN** ve el registro de hoy, y la barra sigue visible

### Requirement: Saludo y tarjeta «Hoy»
El Inicio SHALL saludar con el primer nombre de la persona según la hora («Buenos días», «Buenas tardes» o «Buenas
noches») y mostrar la fecha de hoy. Debajo, la tarjeta «Hoy» SHALL dar un solo dato útil según la familia, sin
recomendaciones ni veredictos de seguridad:
- para CEP, PCT, HEP, VP, HCP y la familia cutánea sin diagnóstico: el índice UV máximo de hoy y su nivel («Índice UV 7 ·
  alto»);
- para EPP y XLP: «Luz de hoy», sin índice ni nivel;
- para AIP, ADP y la familia hepática sin diagnóstico: «Tu registro está aquí cuando lo necesites.».

Tocar el dato de la luz SHALL abrir la Luz del día.

#### Scenario: Persona con PCT
- **GIVEN** una persona con PCT y la luz de hoy con índice UV máximo 7
- **WHEN** abre el Inicio a las 9:00
- **THEN** ve «Buenos días, Ana.», la fecha de hoy y la tarjeta «Hoy» con «Índice UV 7 · alto»

#### Scenario: Persona con EPP
- **GIVEN** una persona con EPP
- **WHEN** abre el Inicio
- **THEN** la tarjeta «Hoy» dice «Luz de hoy», sin número ni nivel, y lleva a la Luz del día

#### Scenario: Persona con AIP
- **GIVEN** una persona con AIP
- **WHEN** abre el Inicio
- **THEN** la tarjeta «Hoy» dice «Tu registro está aquí cuando lo necesites.» y no nombra la luz ni ningún tratamiento

#### Scenario: Luz sin conseguir
- **GIVEN** una persona con PCT, sin conexión y sin ningún dato de luz guardado
- **WHEN** abre el Inicio
- **THEN** la tarjeta «Hoy» dice «Luz de hoy» sin número, y el Inicio funciona igual

### Requirement: Porphy y el registro rápido
Dentro de la tarjeta «Hoy», Porphy SHALL acompañar el total de días registrados («N días registrados»), que cuenta los días
con algo guardado y SHALL NOT contar ni mencionar días sin síntomas, rachas ni días sin crisis. Debajo SHALL haber dos
acciones: «Registrar», que abre el registro de hoy, y «Sin síntomas», que guarda el día sin abrir el registro. Después de
«Sin síntomas», la tarjeta SHALL decir «Registrado hoy.» con la opción «Deshacer», que deja el día como estaba.

#### Scenario: Marca sin síntomas
- **GIVEN** una persona que no registró nada hoy y tiene 11 días registrados
- **WHEN** toca «Sin síntomas»
- **THEN** el día queda guardado sin abrir el registro, la tarjeta dice «Registrado hoy.» con «Deshacer» y «12 días registrados»

#### Scenario: Deshace
- **GIVEN** una persona que acaba de tocar «Sin síntomas» en un día sin registro
- **WHEN** toca «Deshacer»
- **THEN** el día vuelve a estar sin registrar y el total vuelve a 11

#### Scenario: Nunca cuenta días sin síntomas
- **GIVEN** una persona con 30 días registrados, 20 de ellos sin síntomas
- **WHEN** abre el Inicio
- **THEN** ve «30 días registrados» y ninguna cifra de días sin síntomas ni racha

#### Scenario: Ya registró hoy
- **GIVEN** una persona que ya guardó el día desde el registro
- **WHEN** abre el Inicio
- **THEN** la tarjeta dice «Registrado hoy.», sin «Sin síntomas», y «Registrar» sigue abriendo el registro para cambiarlo

### Requirement: Accesos rápidos
Debajo de la tarjeta, el Inicio SHALL mostrar «Accesos rápidos» solo con las pantallas que existen para el tipo. Para
CEP, PCT, HEP, EPP, XLP, VP, HCP y la familia cutánea sin diagnóstico SHALL incluir «Luz del día». Para AIP, ADP y la
familia hepática sin diagnóstico SHALL NOT incluirla, porque la luz no les afecta.

#### Scenario: Acceso a la luz
- **GIVEN** una persona con VP
- **WHEN** toca «Luz del día» en los accesos rápidos
- **THEN** ve la Luz del día, y al volver regresa al Inicio

#### Scenario: Sin acceso a la luz
- **GIVEN** una persona con ADP
- **WHEN** abre el Inicio
- **THEN** no ve «Luz del día» en ninguna parte

### Requirement: Cuidados y Perfil mínimos
La pestaña «Cuidados» SHALL mostrar su título y una línea que dice para qué sirve. La pestaña «Perfil» SHALL mostrar el
nombre de la persona, la tarjeta «Tu tipo de porfiria» y «Cerrar sesión», que cierra la sesión en este celular y vuelve a
la pantalla de acceso. Los datos guardados en el celular SHALL seguir ahí al volver a entrar con la misma cuenta.

#### Scenario: Cierra sesión
- **GIVEN** una persona con sesión en la pestaña «Perfil»
- **WHEN** toca «Cerrar sesión»
- **THEN** ve la pantalla de acceso y ya no puede volver a las pestañas sin entrar de nuevo

#### Scenario: Ve su perfil
- **GIVEN** Ana, con porfiria cutánea sin diagnóstico
- **WHEN** abre «Perfil»
- **THEN** ve «Ana» y, en la tarjeta «Tu tipo de porfiria», «Porfiria cutánea, sin diagnóstico» con «Cambiar»

### Requirement: Cambiar el tipo desde Perfil
La tarjeta «Tu tipo de porfiria» SHALL mostrar el tipo o la familia actual y un botón «Cambiar». «Cambiar» SHALL abrir una
lista con los nueve tipos con diagnóstico, agrupados en agudas y cutáneas, y las dos familias sin diagnóstico, con el
actual marcado y el aviso «Cambiar el tipo cambia lo que ves en el Registro y en la Luz del día. Tus días registrados no se
borran.». «Guardar» SHALL estar activo solo si se eligió otro tipo, y «Cancelar» SHALL cerrar la lista sin cambios.

Al guardar, la app SHALL:
- guardar el nuevo tipo en el perfil de la persona;
- ajustar al nuevo tipo el Inicio, el Registro y la Luz del día;
- conservar los días ya registrados;
- confirmar en la tarjeta solo con «Listo, actualizamos tu tipo.», sin explicar qué cambia en la Luz del día.

El resto de la edición del perfil llega con el grupo G5.

#### Scenario: Pasa a PCT
- **GIVEN** Ana, con porfiria cutánea sin diagnóstico y 12 días registrados
- **WHEN** toca «Cambiar», elige «PCT · Porfiria cutánea tarda» y toca «Guardar»
- **THEN** la tarjeta dice «PCT · Porfiria cutánea tarda» y «Listo, actualizamos tu tipo.», y el Inicio sigue mostrando
  «Luz del día» y «12 días registrados»

#### Scenario: Pasa a AIP
- **GIVEN** una persona con PCT
- **WHEN** cambia su tipo a AIP
- **THEN** ve «Listo, actualizamos tu tipo.», en el Inicio ya no aparece la Luz del día y la app no vuelve a pedir la
  ubicación

#### Scenario: No cambia nada
- **GIVEN** la lista abierta con el tipo actual marcado
- **WHEN** la persona no elige otro
- **THEN** «Guardar» está desactivado, y «Cancelar» cierra la lista sin cambios
