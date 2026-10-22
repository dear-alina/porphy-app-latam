# Nivel 1 · Diagrama de contexto del sistema

> **Proyecto:** PorphyApp · **Sistema:** app móvil, consola de contenido y servicios en Google Cloud  
> **Modelo:** C4 · Nivel 1 de 4 · **Versión:** 1.0

---

## 1. Objetivo

Mostrar quiénes usan **PorphyApp** y con qué sistemas externos se comunica, sin entrar en cómo está construida por dentro. Es la vista más general y la primera que se presenta a cualquier persona, técnica o no.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿Quién usa PorphyApp y con qué sistemas habla? |
| Audiencia | El equipo de UPA Latinoamérica, el comité de especialistas, el equipo de desarrollo y quien evalúe el proyecto |
| Qué **no** muestra | Cómo está construida por dentro: eso es el nivel 2 |
| Nivel anterior | — |
| Siguiente nivel | `Nivel2-DiagramadeContenedores.md` |

---

## 2. Diagrama

![Nivel 1 · Diagrama de contexto del sistema](../../img/nivel1-contexto.png)

> Archivo editable: `img/fuentes-svg/nivel1-contexto.drawio`

---

## 3. Personas (usuarios)

| Persona | Descripción | Qué hace en el sistema |
|---|---|---|
| **Paciente** | Vive con una porfiria o sospecha tenerla | Registra su día, lleva sus tratamientos, ve sus patrones y se identifica en una emergencia |
| **Personal sanitario** | Atiende a la persona en una urgencia | Lee la tarjeta de urgencias con el teléfono bloqueado, donde el sistema lo permita; no usa la app |
| **Equipo de UPA Latinoamérica** | Escribe y mantiene el contenido | Escribe los textos, los vídeos y los eventos en la consola de contenido |
| **Comité de especialistas** | Revisa el contenido clínico | Aprueba cada texto clínico antes de que llegue a nadie |

---

## 4. Sistemas

| Sistema | Tipo | Responsabilidad | Quién lo construye |
|---|---|---|---|
| **PorphyApp** | Sistema en alcance | Registro diario, tarjeta de urgencias, tratamientos, información del tipo y consola de contenido, sin conexión cuando hace falta | El equipo del proyecto |
| **Servicio de identidad** | Sistema externo · Identity Platform | Verificar quién entra con Google, con Apple o con un enlace por correo | Google |
| **Sistema operativo del teléfono** | Sistema externo · iOS y Android | Pantalla bloqueada, cámara, llamada de emergencia y avisos programados | Apple y Google |
| **Tiendas de aplicaciones** | Sistema externo · App Store y Google Play | Distribuir la app y revisar cada versión | Apple y Google |
| **Servicio de notificaciones** | Sistema externo · Firebase Cloud Messaging | Entregar al teléfono el aviso de una corrección de contenido | Google |
| **Correo y calendario del paciente** | Sistema externo | Recibir la invitación de un evento y el aviso de borrado de la cuenta | El proveedor que use la persona |
| **Proveedor de datos de luz** | Sistema externo | Dar las condiciones de luz del día | Un proveedor reemplazable |
| **Porphyria Drug List** | Sistema externo · porphyriadrugs.com | Publicar la lista de medicamentos en las porfirias agudas, la misma para todas las regiones; UPA Latinoamérica publica una copia autorizada como contenido | Sus autores |
| **porphyria.lat** | Sistema externo · sitio de UPA Latinoamérica | Mantener la información ampliada, la biblioteca y los especialistas | UPA Latinoamérica |

---

## 5. Relaciones

| Origen | Destino | Descripción | Protocolo |
|---|---|---|---|
| Paciente | PorphyApp | Registra su día y sus tratamientos | App móvil |
| Personal sanitario | PorphyApp | Lee la tarjeta de urgencias | Pantalla bloqueada del teléfono |
| Equipo de UPA Latinoamérica | PorphyApp | Escribe y publica el contenido | Consola web |
| Comité de especialistas | PorphyApp | Aprueba cada texto clínico | Consola web |
| PorphyApp | Servicio de identidad | Verifica quién entra | HTTPS |
| PorphyApp | Sistema operativo del teléfono | Muestra la tarjeta donde el sistema lo permita y programa los avisos | API nativa |
| Tiendas de aplicaciones | PorphyApp | Instalan y actualizan la app | Tienda |
| PorphyApp | Servicio de notificaciones | Pide el aviso silencioso de una corrección | HTTPS (FCM) |
| PorphyApp | Correo y calendario del paciente | Envía la invitación y el aviso de borrado | Correo |
| PorphyApp | Proveedor de datos de luz | Pide la luz sin la IP del teléfono | HTTPS |
| Porphyria Drug List | PorphyApp | El equipo carga la copia autorizada en la consola | Importación |
| PorphyApp | porphyria.lat | Abre la información sin datos de la persona | HTTPS |

---

## 6. Decisiones y supuestos

| # | Decisión o supuesto | Motivo |
|---|---|---|
| 1 | PorphyApp funciona sin conexión | En una emergencia no se puede depender de la cobertura (ADR-001) |
| 2 | Ningún sistema externo recibe datos de salud | Proteger los datos y cumplir la ley de cada país (DA02) |
| 3 | La identidad la verifica un servicio externo | La app no guarda contraseñas ni cuentas propias (ADR-006) |
| 4 | Cada fuente externa se usa a través de su propia interfaz | La fuente de luz puede cambiar y la lista de fármacos publica versiones nuevas (ADR-005) |
| 5 | Lo que cambia por país es configuración, no código | Abrir un país nuevo sin una versión nueva de la app (ADR-007) |

### Pendientes por definir

| Tema | Detalle |
|---|---|
| Países y orden de lanzamiento | Qué país va primero y cuáles después |
| Región de los datos | Dónde se alojan los datos de cada país, según su ley |
| Proveedor de correo | Con qué servicio se envían las invitaciones y los avisos |

---
