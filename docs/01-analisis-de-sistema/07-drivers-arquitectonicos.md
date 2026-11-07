# Drivers arquitectónicos

Los **drivers arquitectónicos** identificados para el sistema son los siguientes:

| ID | Driver arquitectónico | Origen | ¿Por qué influye en la arquitectura? |
|---|---|---|---|
| DA01 | El sistema debe mantener la tarjeta de urgencias, el registro diario y los tratamientos funcionando sin señal o con el servicio caído. | AC01 – Disponibilidad | Obliga a que el teléfono guarde todo y sea la fuente de verdad, y a sincronizar cuando vuelve la red. |
| DA02 | El sistema debe proteger los datos de salud y no enviarlos a terceros sin el consentimiento de la persona. | AC02 – Seguridad | Influye en el cifrado, en la separación de los almacenes, en qué servicios externos ven algo y en el registro de accesos y consentimientos. |
| DA03 | El sistema no debe interpretar, diagnosticar ni recomendar, y ningún contenido clínico debe llegar sin aprobación. | AC03 – Protección frente a daños | Exige un circuito de publicación con aprobación clínica, separado de la app, y que ninguna parte del sistema calcule conclusiones clínicas. |
| DA04 | El sistema debe abrir la tarjeta de urgencias en 1,5 segundos desde su acceso rápido y guardar el registro del día en menos de un segundo (metas propuestas por validar). | AC04 – Rendimiento | Condiciona que la tarjeta tenga una copia lista en el teléfono para abrirla sin esperar y que el registro se guarde primero en local. |
| DA05 | El sistema debe poder usarse con la letra grande del teléfono, botones grandes y sin depender del color. | AC05 – Capacidad de interacción | Influye en los componentes de interfaz comunes, que tienen que adaptarse al tamaño de letra y no transmitir nada solo con color. |
| DA06 | El sistema debe permitir abrir un país nuevo solo con su configuración. | AC06 – Flexibilidad | Exige que el número de emergencias, la ley y las fuentes sean datos, y que cada fuente externa esté detrás de su propia interfaz. |
| DA07 | El sistema debe permitir cambiar los tipos de porfiria y el contenido sin publicar una versión nueva, y probarse en los nueve tipos. | AC07 – Mantenibilidad | Influye en la separación de la lógica y la interfaz, y en que los tipos sean datos y no código. |
