# Nivel 1 · Diagrama de contexto del sistema

> **Proyecto:** PorphyApp · **Sistema:** app Android y servicios en Google Cloud  
> **Modelo:** C4 · Nivel 1 de 4 · **Versión:** 3.0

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

Cada flecha es una interacción con el sistema y dice qué se hace. Los protocolos y los servicios concretos
están en el nivel 2.

---

## 3. Personas (usuarios)

| Persona | Descripción | Qué hace en el sistema |
|---|---|---|
| **Paciente** | Vive con una porfiria o la acompaña como cuidador | Registra su día, lleva sus tratamientos y se identifica en una emergencia |
| **Personal sanitario** | Atiende a la persona en una urgencia | Lee la tarjeta de urgencias en el celular de la persona o en su PDF, sin cuenta propia |
| **Equipo técnico** | Desarrolla y publica PorphyApp | Publica las versiones de la app y escribe la configuración y las correcciones en la consola de Firebase |

El equipo de UPA Latinoamérica y el comité de especialistas no usan el sistema. Reciben las inscripciones a
los encuentros y las opiniones a través del equipo técnico, y el comité aprueba el contenido clínico, que
llegará con el paquete de contenido de una versión posterior (ADR-004).

---

## 4. Sistemas

| Sistema | Tipo | Responsabilidad | Quién lo construye |
|---|---|---|---|
| **PorphyApp** | Sistema en alcance | La app Android y sus servicios en Google Cloud: registro diario, Cuidados, tarjeta de urgencias, información del tipo, comunidad y cuenta. Funciona sin conexión; no diagnostica ni recomienda | El equipo técnico |
| **Expo Application Services** | Sistema externo · EAS Build y EAS Update | Compilar la APK y publicar las actualizaciones por internet (ADR-011) | Expo |
| **Sistema operativo del celular** | Sistema externo · Android | Cámara, marcador y mensajes, avisos programados, compartir, correo y widget | Google |
| **Servicio de identidad** | Sistema externo · Identity Platform | Verificar quién entra con Google o con un enlace por correo, y enviar ese enlace (ADR-006). El acceso con Apple es de una versión posterior | Google |
| **porfiria.lat** | Sistema externo · sitio de Porfirias Unidas Latinoamérica | La biblioteca, los especialistas, las páginas de cada tipo y la seguridad de fármacos | UPA Latinoamérica |
| **Open-Meteo** | Sistema externo · proveedor de datos de luz | El índice UV y la luz del día de una zona ([open-meteo.com](https://open-meteo.com/)) | Open-Meteo |

---

## 5. Relaciones

| Origen | Destino | Descripción |
|---|---|---|
| Paciente | PorphyApp | Registra su día y sus tratamientos |
| Personal sanitario | PorphyApp | Lee la tarjeta de urgencias en el celular de la persona |
| Equipo técnico | PorphyApp | Publica versiones y escribe la configuración y las correcciones (consola) |
| Expo Application Services | PorphyApp | Entrega la APK y las actualizaciones |
| PorphyApp | Sistema operativo del celular | Usa la cámara, el marcador, los avisos, compartir y el widget |
| PorphyApp | Servicio de identidad | Verifica quién entra |
| PorphyApp | porfiria.lat | Abre sus páginas, sin datos de la persona |
| PorphyApp | Open-Meteo | Consulta la luz de una zona de 10 km, sin datos de la persona |

---

## 6. Decisiones

| # | Decisión | Motivo |
|---|---|---|
| 1 | PorphyApp funciona sin conexión | En una emergencia no se puede depender de la cobertura (ADR-001) |
| 2 | Ningún sistema externo recibe datos de salud | Proteger los datos y cumplir la ley de cada país (DA02). Open-Meteo solo recibe una celda de unos 10 km, desde el servicio de PorphyApp (ADR-005, ADR-008) |
| 3 | La identidad la verifica un servicio externo | La app no guarda contraseñas ni cuentas propias (ADR-006) |
| 4 | Cada fuente externa se usa a través de su propio contrato | El proveedor de luz se puede cambiar sin tocar la app (ADR-005) |
| 5 | Lo que cambia por país es configuración, no código | Abrir un país nuevo sin cambiar el código (ADR-007) |
| 6 | El contenido clínico va dentro de la app y es sintético | Tiene la forma del paquete de contenido, que es de una versión posterior (ADR-004, RNF-10) |
| 7 | El primer país es Perú, y los datos de las personas se alojan en `southamerica-west1` (Santiago de Chile) | Es la región de Google Cloud más cercana a Perú ([ubicaciones de Google Cloud](https://cloud.google.com/about/locations)) |

---
