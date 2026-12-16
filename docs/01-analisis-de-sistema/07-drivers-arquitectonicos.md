# Drivers arquitectónicos

Los **drivers arquitectónicos** identificados para el sistema son los siguientes:

| ID | Driver arquitectónico | Origen | ¿Por qué influye en la arquitectura? |
|---|---|---|---|
| DA01 | El sistema debe mantener la tarjeta de urgencias, el registro diario y los tratamientos funcionando sin señal o con el servicio caído. | AC01 – Disponibilidad | Obliga a que el celular guarde todo y sea la fuente de verdad, y a sincronizar cuando vuelve la red. |
| DA02 | El sistema debe proteger los datos de salud y no enviarlos a terceros sin el consentimiento de la persona. | AC02 – Seguridad | Influye en las reglas de Firestore y de Storage, en el cifrado de las fotos, en que lo que se envía a UPA vaya por una vía aparte y en que el proveedor de luz no vea el celular. |
| DA03 | El sistema no debe interpretar, diagnosticar ni recomendar, y ningún contenido clínico debe llegar sin aprobación. | AC03 – Protección frente a daños | Hace que ninguna parte del sistema calcule conclusiones clínicas, que el contenido sea de solo lectura para la app y que el contenido de esta versión sea sintético. |
| DA04 | El sistema debe abrir la tarjeta de urgencias en 1,5 segundos y guardar el registro del día en menos de un segundo. | AC04 – Rendimiento | Condiciona que la tarjeta se arme en el celular con lo que ya tiene y que el registro se guarde primero en local. |
| DA05 | El sistema debe poder usarse con la letra grande del celular, botones grandes y sin depender del color. | AC05 – Capacidad de interacción | Influye en los componentes de interfaz comunes de `shared/ui`, que se adaptan al tamaño de letra y no transmiten nada solo con color. |
| DA06 | El sistema debe permitir abrir un país nuevo solo con su configuración. | AC06 – Flexibilidad | Exige que los números de emergencias, la edad mínima y la división territorial sean datos del contenido, y que cada fuente externa esté detrás de su propia interfaz. |
| DA07 | El sistema debe permitir cambiar los campos de los tipos y el contenido sin cambiar las pantallas, y probarse en los once perfiles. | AC07 – Mantenibilidad | Influye en la separación de la lógica y la interfaz, y en que los tipos sean datos y no código. |
