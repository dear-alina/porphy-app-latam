## Purpose

El intermediario de luz es el servicio REST que da la luz de hoy para una zona. Pide el dato al proveedor sin que el
proveedor vea el celular, y comparte una sola consulta entre todas las personas de la misma zona (ADR-005, RF-24).

## ADDED Requirements

### Requirement: Solo con una sesión válida
`GET /v1/luz` SHALL exigir el token de Identity Platform en `Authorization: Bearer`. Sin token, o con uno vencido o de otro
proyecto, SHALL responder 401 sin consultar al proveedor. El servicio SHALL NOT guardar el uid, la IP ni la posición de
quien llama.

#### Scenario: Sin token
- **WHEN** alguien llama a `GET /v1/luz?lat=-12.1&lon=-77.0` sin `Authorization`
- **THEN** recibe 401 y el proveedor no recibe ninguna consulta

#### Scenario: Con un token válido
- **GIVEN** una sesión de la app con su token vigente
- **WHEN** llama a `GET /v1/luz?lat=-12.1&lon=-77.0`
- **THEN** recibe 200 con la luz de hoy de esa zona

### Requirement: Qué recibe y qué devuelve
El servicio SHALL recibir `lat` (de -90 a 90) y `lon` (de -180 a 180) y redondearlos a una celda de 0,1° (unos 10 km)
antes de cualquier otro uso. Si faltan o están fuera de rango, SHALL responder 400 con un mensaje claro. La respuesta 200
SHALL traer:
- la celda;
- la fecha local de la zona y su zona horaria;
- el índice UV máximo del día y su nivel (`low` de 0 a 2, `moderate` de 3 a 5, `high` de 6 o más);
- el índice de cada una de las 24 horas;
- el tramo del nivel más alto;
- la fuente;
- la hora en que se obtuvo del proveedor.

El contrato SHALL estar descrito en `openapi.yaml`.

#### Scenario: Coordenadas fuera de rango
- **WHEN** alguien con sesión llama con `lat=120`
- **THEN** recibe 400 con un mensaje que dice qué valor no es válido

#### Scenario: Dos puntos cercanos caen en la misma celda
- **WHEN** se piden `lat=-12.12, lon=-77.03` y `lat=-12.08, lon=-77.01`
- **THEN** las dos respuestas traen la misma celda (-12.1, -77.0) y los mismos datos

### Requirement: Caché por celda y por día
El servicio SHALL guardar la respuesta del proveedor por celda y por fecha local, y responder desde la caché durante al
menos una hora. Muchas personas de la misma celda SHALL generar una sola consulta al proveedor por hora, también si llegan
al mismo tiempo. La respuesta SHALL decir con `Cache-Control` cuánto tiempo puede reutilizarse.

#### Scenario: Mil personas en la misma zona
- **GIVEN** una caché vacía
- **WHEN** llegan 1 000 pedidos de la misma celda en un minuto
- **THEN** el proveedor recibe una sola consulta y los 1 000 reciben los mismos datos

### Requirement: Proveedor intercambiable y fallas
El proveedor SHALL quedar detrás de una interfaz, con dos implementaciones que se eligen por configuración, sin tocar el
resto del servicio: Open-Meteo y un doble con datos fijos para los tests y la prueba de carga. Si el proveedor falla o
tarda más de 5 segundos, SHALL responder 503 con un mensaje claro, sin inventar datos.

#### Scenario: El proveedor no responde
- **GIVEN** el proveedor caído y sin ese dato en la caché
- **WHEN** alguien con sesión pide la luz
- **THEN** recibe 503 y ningún dato inventado

#### Scenario: Doble para la prueba de carga
- **GIVEN** el servicio configurado con el proveedor doble
- **WHEN** recibe pedidos
- **THEN** responde con los datos fijos del doble y nunca llama a Open-Meteo
