## Purpose

El equipo puede exigir una versión de la app que corrige un fallo de seguridad clínica y apagar una función sin publicar
otra versión, sin que la app quede incoherente (RF-45, RNF-11, CU-23).

## ADDED Requirements

### Requirement: Actualización obligatoria
La app SHALL leer al abrirse la configuración remota, que puede fijar una versión mínima y el motivo. Si la versión
instalada es menor, SHALL mostrar solo «Actualiza la app» con el motivo («Corregimos: …») y «Actualizar», que abre el
enlace de instalación de la configuración. SHALL NOT dejar pasar a ninguna otra pantalla. Sin conexión, SHALL usar la
última configuración guardada; sin ninguna guardada, SHALL dejar pasar. Si la configuración no existe o no se puede
leer, SHALL dejar pasar con todo encendido.

#### Scenario: Versión vieja
- **GIVEN** la versión mínima 1.3.0 con el motivo «la guía de la hemina tenía un error» y la app en 1.2.0
- **WHEN** abre la app
- **THEN** ve «Actualiza la app», «Corregimos: la guía de la hemina tenía un error» y «Actualizar», y no puede seguir

#### Scenario: Sin reglas publicadas
- **GIVEN** un proyecto donde la configuración todavía no se puede leer
- **WHEN** abre la app
- **THEN** entra como siempre, con todas las funciones encendidas

#### Scenario: Versión al día
- **GIVEN** la versión mínima 1.2.0 y la app en 1.2.0
- **WHEN** abre la app
- **THEN** entra como siempre

### Requirement: Funciones apagables
La configuración remota SHALL poder apagar «Vídeos», «Comunidad», «Widget» y «Consulta de fármacos». Una función apagada
SHALL desaparecer de toda la app, sin dejar botones, filas ni accesos que no llevan a nada. Encenderla de nuevo SHALL
devolverla sin publicar una versión. Sin configuración, todo SHALL estar encendido.

#### Scenario: Apaga la comunidad
- **GIVEN** «Comunidad» apagada en la configuración
- **WHEN** la persona abre el Inicio
- **THEN** no ve «Comunidad» en los accesos rápidos ni en ninguna otra parte
