# Arquitectura del sistema

## Diagrama de arquitectura

![Arquitectura del sistema de PorphyApp](../../img/arquitectura-inicial.png)

## Descripción

La arquitectura muestra PorphyApp de lejos: quién la usa, qué corre en el celular, qué corre en Google
Cloud, dónde se guardan los datos y con qué sistemas externos se comunica. Cómo se organiza el código
por dentro está en el [enfoque arquitectónico](enfoque-arquitectonico.md).

Los **actores** son el paciente, que usa la app cada día; quien lo atiende en una urgencia, que lee la
tarjeta de urgencias en el celular de la persona; y el equipo técnico, que publica la app, las reglas,
el servicio de PorphyApp y la configuración remota.

En el **celular** están la app, el widget del registro y dos almacenes. La caché de Firestore no es una
base de datos aparte: es la copia que el SDK de Firestore guarda dentro de la app, y es la fuente de
verdad de los datos de la persona. La app guarda primero en ella, sin esperar a la red (ADR-001). El
almacén clave-valor (MMKV) guarda los borradores del alta y del día, los avisos elegidos y los ajustes. El contenido
clínico, sintético en esta versión, va dentro de la app (ADR-004). Los almacenes se detallan en el
[nivel 2 del modelo C4](../04-modelo-c4/Nivel2-DiagramadeContenedores.md).

En **Google Cloud** hay un proyecto, `porphyapp-latam`, en la región `southamerica-west1` (ADR-003):

- **Firestore** guarda los datos de cada persona en `patients/{uid}`, solo para su dueño; la
  configuración remota y las correcciones, que la app solo lee; y las inscripciones y las opiniones,
  que la app solo crea.
- **Cloud Storage** guarda las fotos de la piel, cifradas en el celular y solo con consentimiento
  (ADR-010).
- **El servicio de PorphyApp**, en Cloud Run, hace lo que el celular no puede hacer solo: pedir la luz
  del día sin dejar ver la IP del celular (ADR-005), y borrar la cuenta y cerrar la sesión de otros
  celulares con el Admin SDK (ADR-008).
- **Firebase Hosting** sirve la página de PorphyApp en `porphyapp.lat`, con la descarga de la APK y la API en
  Swagger, además de la página del enlace de acceso y los vídeos.

Si la persona activó la copia en la nube, la caché de Firestore sincroniza directo con
`patients/{uid}` cuando vuelve la red: las escrituras no pasan por el servicio. Sin la copia, la red
de Firestore queda apagada y los datos se quedan en el celular. Lo que no es de la persona (la
configuración, las correcciones, las inscripciones y las opiniones) va por la API REST de Firestore,
con el token de la sesión, así que funciona también con la copia apagada (ADR-009).

Los **sistemas externos** son Identity Platform, para entrar con Google o con un enlace por correo;
Open-Meteo, el proveedor de datos de luz, al que solo llama el servicio; porfiria.lat, el sitio de UPA
Latinoamérica, que la app abre dentro de ella; y Expo Application Services, que compila la APK y
publica las actualizaciones (ADR-011). La Porphyria Drug List viaja dentro del contenido.
