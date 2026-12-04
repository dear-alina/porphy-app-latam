## Purpose

Cómo se guarda cada día del registro: siempre primero en el celular, y en la nube solo si la persona autorizó la copia.
También qué estado del guardado se le muestra, para que nunca crea que algo subió cuando no subió (ADR-001, EQ-01,
EQ-02, RNF-14).

## ADDED Requirements

### Requirement: Guardar sin esperar la red
El sistema SHALL guardar el día en el celular al tocar «Guardar», en menos de 1 segundo y con o sin conexión (EQ-04).
Guardar el mismo día dos veces SHALL dejar un solo día.

#### Scenario: Guarda en modo avión
- **GIVEN** una persona con el celular en modo avión
- **WHEN** registra su día y toca «Guardar»
- **THEN** el día queda guardado en menos de 1 segundo y la barra dice «Guardado en el celular»

#### Scenario: Un solo día por fecha
- **WHEN** la persona guarda el 3 de diciembre dos veces
- **THEN** existe un solo registro del 3 de diciembre, con lo último que guardó

### Requirement: Estado del guardado que dice la verdad
La barra del registro SHALL mostrar uno de estos estados:
- «Sin registrar»;
- «Sin guardar»;
- «Guardado en el celular», sin la copia en la nube;
- «Guardado en el celular · se sube con conexión», con la copia y el día todavía sin subir;
- «Subido», cuando el servidor lo aceptó;
- «No se pudo subir», cuando el servidor lo rechazó.

Sin la copia en la nube, la barra SHALL NOT sugerir que el día se va a subir.

#### Scenario: Sin la copia en la nube
- **GIVEN** una persona que no autorizó la copia en la nube
- **WHEN** guarda su día, con o sin conexión
- **THEN** la barra dice «Guardado en el celular» y nunca «se sube con conexión» ni «Subido»

#### Scenario: Con la copia y sin red
- **GIVEN** una persona con la copia en la nube y sin conexión
- **WHEN** guarda su día
- **THEN** la barra dice «Guardado en el celular · se sube con conexión»

#### Scenario: Vuelve la red
- **GIVEN** un día guardado con la copia activa y sin conexión
- **WHEN** vuelve la conexión y el servidor acepta el día
- **THEN** la barra pasa a «Subido» sin que la persona toque nada

#### Scenario: El servidor rechaza el día
- **WHEN** el servidor rechaza un día (por ejemplo, por las reglas)
- **THEN** la barra dice «No se pudo subir» y el botón «Intentar otra vez» lo vuelve a enviar; el día sigue guardado en el celular

### Requirement: Nada sale del celular sin la copia
Sin la copia en la nube, ningún día SHALL enviarse a un servidor, aunque haya conexión (EQ-02, HU26).

#### Scenario: Con conexión y sin la copia
- **GIVEN** una persona sin la copia en la nube y con conexión
- **WHEN** guarda tres días
- **THEN** ninguno aparece en Firestore y los tres siguen en el celular

#### Scenario: Activa la copia después
- **GIVEN** una persona con días guardados solo en el celular
- **WHEN** activa la copia en la nube
- **THEN** los días guardados suben cuando hay conexión
