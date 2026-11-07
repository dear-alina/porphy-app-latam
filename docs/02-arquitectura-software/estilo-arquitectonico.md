# Estilo arquitectónico

PorphyApp usa una **arquitectura en capas offline-first con MVVM por funcionalidades**: el teléfono
guarda todo y funciona sin señal (ADR-001); la app se organiza por funcionalidades, cada una con su
pantalla, su ViewModel, sus reglas y sus datos (ADR-002); y los datos de las personas y el contenido
clínico viven en dos dominios que no se tocan (ADR-003).

Es la separación que recomienda la [guía de arquitectura de Android](https://developer.android.com/topic/architecture):
una capa de interfaz con contenedores de estado, reglas aparte y una capa de datos que es la única
fuente de verdad, con el estado bajando a la pantalla y los eventos subiendo. Por qué se eligió está
en el [enfoque arquitectónico](enfoque-arquitectonico.md).

![Estilo arquitectónico de PorphyApp](../../img/estilo-arquitectonico.png)
