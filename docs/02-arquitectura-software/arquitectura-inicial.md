# Arquitectura inicial del sistema

## Diagrama de arquitectura

![Arquitectura inicial de PorphyApp](../../img/arquitectura-inicial.png)

## Descripción

La arquitectura inicial muestra PorphyApp de lejos: quién la usa, qué corre en el teléfono, qué corre
en Google Cloud, dónde se guardan los datos y con qué sistemas externos se comunica. Cómo se organiza
el código por dentro está en el [enfoque arquitectónico](enfoque-arquitectonico.md).

Las **personas** son el paciente, que usa la app cada día, y quien lo atiende en una urgencia, que
lee la tarjeta de urgencias en el teléfono de la persona. El equipo técnico arma y publica el paquete
de contenido con los textos que escribe el equipo de UPA Latinoamérica y aprueba el comité de
especialistas, fuera de la app.

En el **teléfono** están la app, el widget del registro y la caché de Firestore. La caché no es una
base de datos aparte: es la copia que el SDK de Firestore guarda dentro de la app, y es la fuente de
verdad de los datos de la persona. La app guarda primero en ella, sin esperar a la red (ADR-001). Los
demás almacenes del teléfono (MMKV y los archivos del paquete) se detallan en el
[nivel 2 del modelo C4](../04-modelo-c4/Nivel2-DiagramadeContenedores.md).

En **Google Cloud** hay dos proyectos que no se tocan (ADR-003). El de los datos de las personas
tiene la base de datos del paciente, el almacén de fotos y los servicios que hacen lo que el teléfono
no puede hacer solo: borrar la cuenta y cerrar el teléfono anterior, enviar avisos y correos, y
pedir la luz del día sin dejar ver la IP del teléfono. El del contenido clínico guarda el paquete
firmado y los vídeos.

Si la persona activó la copia en la nube, la caché de Firestore sincroniza directo con la base de
datos del paciente cuando vuelve la red: las escrituras no pasan por un servicio propio. Sin la copia,
la red de Firestore queda apagada y los datos se quedan en el teléfono. La app descarga el paquete y comprueba su firma antes de
usarlo (ADR-004).

Los **sistemas externos** son el servicio de identidad, para entrar con Google, con Apple o con un
enlace por correo (en la primera versión, para Android, Google y el enlace; el acceso con Apple se
implementa en una versión posterior); el servicio de notificaciones, solo para el aviso de una corrección; el proveedor
de datos de luz, y la Porphyria Drug List, cuya copia autorizada entra en el paquete con la
herramienta de publicación (ADR-005).
