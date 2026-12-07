# Nivel 1 · Diagrama de contexto del sistema

> **Proyecto:** PorphyApp · **Sistema:** app móvil y servicios en Google Cloud  
> **Modelo:** C4 · Nivel 1 de 4 · **Versión:** 2.0

---

## 1. Objetivo

Mostrar quiénes usan **PorphyApp** y con qué sistemas externos se comunica, sin entrar en cómo está construida por dentro. Es la vista más general y la primera que se presenta a cualquier persona, técnica o no.

| Aspecto | Descripción |
|---|---|
| Pregunta que responde | ¿Quién usa PorphyApp y con qué sistemas habla? |
| Audiencia | El equipo de UPA Latinoamérica, el comité de especialistas, el equipo técnico y quien evalúe el proyecto |
| Qué **no** muestra | Cómo está construida por dentro: eso es el nivel 2 |
| Nivel anterior | — |
| Siguiente nivel | `Nivel2-DiagramadeContenedores.md` |

---

## 2. Diagrama

![Nivel 1 · Diagrama de contexto del sistema](../../img/nivel1-contexto.png)

> Archivo editable: `img/fuentes-svg/nivel1-contexto.drawio`

Las líneas continuas son interacciones con el sistema. La línea discontinua es el intercambio editorial,
que ocurre fuera del sistema: el equipo de UPA Latinoamérica y el comité entregan los textos aprobados al
equipo técnico. Las etiquetas dicen qué se hace; los protocolos y los servicios concretos están en el nivel 2.

---

## 3. Personas (usuarios)

| Persona | Descripción | Qué hace en el sistema |
|---|---|---|
| **Paciente** | Vive con una porfiria o sospecha tenerla | Registra su día, lleva sus tratamientos y se identifica en una emergencia |
| **Personal sanitario** | Atiende a la persona en una urgencia | Lee la tarjeta de urgencias en el teléfono de la persona, sin cuenta propia |
| **Equipo técnico** | Desarrolla PorphyApp y publica el contenido | Arma, firma y publica el paquete de contenido con los textos aprobados |
| **Equipo de UPA Latinoamérica** | Escribe y mantiene el contenido | Escribe los textos, los vídeos y los eventos y los entrega al equipo técnico; no usa el sistema |
| **Comité de especialistas** | Revisa el contenido clínico | Aprueba cada texto clínico antes de que entre en el paquete; no usa el sistema |

---

## 4. Sistemas

| Sistema | Tipo | Responsabilidad | Quién lo construye |
|---|---|---|---|
| **PorphyApp** | Sistema en alcance | Registro diario, tarjeta de urgencias, tratamientos e información del tipo, sin conexión cuando hace falta, y la publicación del paquete de contenido | El equipo técnico |
| **Servicio de identidad** | Sistema externo · Identity Platform | Verificar quién entra con Google, con Apple o con un enlace por correo, y enviar ese enlace. En la primera versión, para Android, Google y el enlace; el acceso con Apple se implementa en una versión posterior | Google |
| **Sistema operativo del teléfono** | Sistema externo · iOS y Android | Cámara, llamada de emergencia, avisos programados y widget | Apple y Google |
| **Tiendas de aplicaciones** | Sistema externo · App Store y Google Play | Distribuir la app y revisar cada versión | Apple y Google |
| **Servicio de notificaciones** | Sistema externo · Firebase Cloud Messaging | Entregar al teléfono el aviso de una corrección de contenido | Google |
| **Correo y calendario del paciente** | Sistema externo | Recibir el enlace para entrar, la invitación de un evento y el aviso de borrado de la cuenta | El proveedor que use la persona |
| **Proveedor de datos de luz** | Sistema externo | Dar las condiciones de luz del día | Un proveedor reemplazable |
| **Porphyria Drug List** | Sistema externo · porphyriadrugs.com | Publicar la lista de medicamentos en las porfirias agudas, la misma para todas las regiones; el equipo técnico incluye una copia autorizada en el paquete | Sus autores |
| **porphyria.lat** | Sistema externo · sitio de UPA Latinoamérica | Mantener la información ampliada, la biblioteca y los especialistas | UPA Latinoamérica |

---

## 5. Relaciones

| Origen | Destino | Descripción |
|---|---|---|
| Paciente | PorphyApp | Registra su día y sus tratamientos en la app |
| Personal sanitario | PorphyApp | Lee la tarjeta de urgencias en el teléfono de la persona |
| Equipo técnico | PorphyApp | Arma, firma y publica el paquete de contenido con la herramienta de publicación |
| Equipo de UPA Latinoamérica y comité | Equipo técnico | Entregan los textos aprobados fuera del sistema |
| PorphyApp | Servicio de identidad | Verifica quién entra |
| Servicio de identidad | Correo y calendario del paciente | Envía el enlace para entrar |
| PorphyApp | Sistema operativo del teléfono | Usa la cámara, la llamada de emergencia, los avisos programados y el widget |
| Tiendas de aplicaciones | PorphyApp | Instalan y actualizan la app |
| PorphyApp | Servicio de notificaciones | Solicita distribuir el aviso de corrección |
| Servicio de notificaciones | PorphyApp | Entrega el aviso de corrección |
| PorphyApp | Correo y calendario del paciente | Envía la invitación y el aviso de borrado |
| PorphyApp | Proveedor de datos de luz | Consulta las condiciones de luz |
| Porphyria Drug List | PorphyApp | El equipo técnico incluye la copia autorizada en el paquete |
| PorphyApp | porphyria.lat | Abre la información sin datos de la persona |

---

## 6. Decisiones y supuestos

| # | Decisión o supuesto | Motivo |
|---|---|---|
| 1 | PorphyApp funciona sin conexión | En una emergencia no se puede depender de la cobertura (ADR-001) |
| 2 | Ningún sistema externo recibe datos de salud | Proteger los datos y cumplir la ley de cada país (DA02) |
| 3 | La identidad la verifica un servicio externo | La app no guarda contraseñas ni cuentas propias (ADR-006) |
| 4 | Cada fuente externa se usa a través de su propia interfaz | La fuente de luz puede cambiar y la lista de fármacos publica versiones nuevas (ADR-005) |
| 5 | Lo que cambia por país es configuración, no código | Abrir un país nuevo sin una versión nueva de la app (ADR-007) |
| 6 | El primer país es Perú, y los datos de las personas se alojan en `southamerica-west1` (Santiago) | Es la región de Google Cloud más cercana a Perú |

### Pendientes por definir

| Tema | Detalle |
|---|---|
| Proveedor de correo | Con qué servicio se envían las invitaciones y los avisos |

---
