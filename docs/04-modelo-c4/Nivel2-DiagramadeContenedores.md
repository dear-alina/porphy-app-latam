# Nivel 2 · Diagrama de contenedores

> **Proyecto:** PorphyApp · **Sistema detallado:** PorphyApp  
> **Modelo:** C4 · Nivel 2 de 4 · **Versión:** 1.0

---

## 1. Objetivo

Mostrar las aplicaciones y los almacenes de datos que forman PorphyApp, la tecnología de cada uno y cómo se comunican entre ellos.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿De qué piezas está hecho PorphyApp y cómo hablan entre ellas? |
| Audiencia | El equipo de desarrollo y quien opere los servicios |
| Qué es un contenedor | Algo que se ejecuta o guarda datos por separado: una app, un servicio, una base de datos o un almacén de archivos |
| Nivel anterior | `Nivel1-DiagramadeContextodelSistema.md` |
| Siguiente nivel | `Nivel3-Diagrama-de-Componentes.md` |

---

## 2. Diagrama

![Nivel 2 · Diagrama de contenedores](../../img/nivel2-contenedores.png)

> Archivo editable: `img/fuentes-svg/nivel2-contenedores.drawio`

---

## 3. Contenedores

| Contenedor | Tecnología | Responsabilidad | Datos que maneja |
|---|---|---|---|
| **Aplicación móvil** | Expo (React Native), TypeScript | Todo lo que usa la persona, organizado en vista, ViewModel, dominio y datos (MVVM) | Los de la persona, en el almacén local |
| **Almacén local** | Caché persistente de Firestore en el teléfono | Ser la fuente de verdad y funcionar sin señal | Registro, perfil, tratamientos y tarjeta |
| **Servicio de datos del paciente** | Cloud Functions y reglas de seguridad | Borrar la cuenta, cerrar el teléfono anterior y decidir quién lee y escribe qué | Ninguno propio |
| **Base de datos del paciente** | Firestore | Guardar el registro de cada persona | Datos de salud, cifrados |
| **Almacén de fotos** | Cloud Storage | Guardar las fotos de la piel, solo con consentimiento | Fotos cifradas |
| **Almacén de auditoría** | Por decidir | Registrar quién leyó o cambió qué | Accesos, sin contenido clínico |
| **Almacén de telemetría** | BigQuery | Guardar eventos de uso anónimos de una lista cerrada | Eventos sin datos de salud |
| **Servicio de avisos y correo** | Cloud Run | Enviar la invitación de un evento, el aviso de borrado y el aviso silencioso de una corrección | Correo de la persona, solo para el envío |
| **Intermediario de luz** | Función de Cloud Run | Consultar la luz del día sin dejar ver la IP del teléfono | Ubicación redondeada |
| **Consola de contenido** | Aplicación web en Cloud Run | Escribir, aprobar y publicar el contenido | Textos, aprobaciones y eventos |
| **Base de datos de contenido** | Firestore | Guardar el contenido con su historial | Textos, versiones y aprobaciones |
| **Vídeos** | Cloud Storage | Guardar los vídeos aprobados | Vídeos y transcripciones |
| **Paquete de contenido** | Cloud Storage | Servir al teléfono el contenido publicado, firmado | Tipos, país, textos y lista de fármacos |

---

## 4. Relaciones

| Origen | Destino | Descripción | Protocolo |
|---|---|---|---|
| Aplicación móvil | Almacén local | Lee y escribe al instante, sin esperar a la red | SDK de Firestore |
| Almacén local | Base de datos del paciente | Sincroniza directo cuando vuelve la red | SDK de Firestore (HTTPS) |
| Aplicación móvil | Servicio de datos del paciente | Pide borrar la cuenta o cerrar el teléfono anterior | HTTPS |
| Aplicación móvil | Almacén de fotos | Sube fotos cifradas, solo con consentimiento | HTTPS |
| Aplicación móvil | Almacén de telemetría | Envía eventos anónimos | HTTPS |
| Aplicación móvil | Intermediario de luz | Pide la luz del día | HTTPS |
| Aplicación móvil | Servicio de identidad | Verifica la sesión | HTTPS |
| Aplicación móvil | Sistema operativo del teléfono | Muestra la tarjeta donde el sistema lo permita, usa la cámara y programa avisos | API nativa |
| Servicio de datos del paciente | Base de datos del paciente | Aplica reglas, borra y caduca | Interno de Google Cloud |
| Servicio de datos del paciente | Servicio de avisos y correo | Pide el correo de borrado | HTTPS |
| Servicio de avisos y correo | Servicio de notificaciones | Envía el aviso silencioso de una corrección | FCM |
| Consola de contenido | Paquete de contenido | Publica el paquete firmado | Cloud Storage |
| Consola de contenido | Servicio de avisos y correo | Pide el aviso de una corrección | HTTPS |
| Paquete de contenido | Aplicación móvil | La app lo descarga y comprueba la firma | HTTPS |
| Porphyria Drug List | Consola de contenido | El equipo carga la copia autorizada | Importación |

---

## 5. Decisiones arquitectónicas reflejadas

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| El teléfono es la fuente de verdad y sincroniza directo con Firestore (ADR-001) | Un servidor propio por el que pase cada escritura | En una emergencia no se puede depender de la red, y el registro tiene que guardarse al instante |
| App en capas con MVVM e inyección de dependencias (ADR-002) | Pantallas que llaman al almacén por su cuenta | Una sola puerta a los datos y reglas que se prueban sin teléfono |
| Dos proyectos de Google Cloud: personas y contenido (ADR-003) | Un solo proyecto con todo | Quien edita contenido no puede llegar a los datos de nadie |
| El contenido viaja como un paquete firmado que publica la consola (ADR-004) | El teléfono lee la base de datos de contenido en vivo | Funciona sin conexión y una corrección llega sin pasar por las tiendas |
| Cada fuente externa detrás de su propio adaptador (ADR-005) | Llamar a cada fuente desde la app | La fuente de luz puede cambiar y la lista de fármacos publica versiones nuevas |
| Identidad delegada en Identity Platform (ADR-006) | Cuentas y contraseñas propias | La app no guarda contraseñas |
| Configuración por país dentro del paquete (ADR-007) | Una versión de la app por país | Abrir un país sin tocar el código |

---

## 6. Seguridad entre contenedores

| Comunicación | Medida |
|---|---|
| Teléfono → base de datos del paciente | Reglas de Firestore: cada persona solo lee y escribe lo suyo; todo viaja cifrado (RNF-02) |
| Teléfono → almacén de fotos | Solo con el consentimiento registrado; las fotos se cifran antes de subir (RF-47) |
| Teléfono → paquete de contenido | Solo lectura; la app comprueba la firma antes de usarlo |
| Teléfono → intermediario de luz | La ubicación va redondeada y el proveedor nunca ve la IP del teléfono (RNF-05) |
| Teléfono → telemetría | Solo eventos de una lista cerrada, sin datos de salud (RNF-05) |
| Proyecto de las personas ↔ proyecto del contenido | No comparten almacenes; solo cruza el pedido de un aviso de corrección, sin datos de nadie (RNF-08) |

---
