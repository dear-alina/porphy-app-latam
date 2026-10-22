# Estilo arquitectónico

PorphyApp usa una **arquitectura en capas offline-first con MVVM**: el teléfono guarda todo y funciona sin señal (ADR-001), la app se organiza en vista, ViewModel, dominio y datos (ADR-002), y los datos de las personas y el contenido clínico viven en dos dominios que no se tocan (ADR-003). Es la estructura que recomienda la [guía de arquitectura de Android](https://developer.android.com/topic/architecture), y por qué se eligió está en el [análisis de arquitectura](../../analisis-de-arquitectura.md).

![Estilo arquitectónico de PorphyApp](../../img/estilo-arquitectonico.png)
