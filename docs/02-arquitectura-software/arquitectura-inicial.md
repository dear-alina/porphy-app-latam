# Arquitectura inicial del sistema

## Diagrama de arquitectura

![Arquitectura inicial de PorphyApp](../../img/arquitectura-inicial.png)

## Descripción

La arquitectura inicial de PorphyApp ordena el teléfono en tres capas, siguiendo MVVM, y las rodea de los servicios en Google Cloud y de los sistemas externos.

La **interfaz** es lo que se ve: la vista y el ViewModel de cada pantalla, la tarjeta que el personal sanitario lee con el teléfono bloqueado donde el sistema lo permita, el widget del registro y la consola donde el equipo de UPA Latinoamérica escribe el contenido que aprueba el comité de especialistas.

El **dominio** reúne las reglas como funciones puras: qué cuenta como día registrado, cuándo toca una toma, qué filas lleva la tarjeta de urgencias y a qué número de emergencias llama, según el tipo de porfiria y el país.

Los **datos en el teléfono** son los repositorios y el almacén local. Los repositorios son la única puerta: el ViewModel guarda a través de ellos sin esperar a la red, y el almacén local sincroniza directo con la base de datos del paciente cuando vuelve la conexión.

Los **servicios en Google Cloud** hacen lo que el teléfono no puede hacer solo. El servicio de datos del paciente borra la cuenta y cierra el teléfono anterior. La consola publica el paquete de contenido firmado, que la app descarga y comprueba (ADR-004). El servicio de avisos y correo envía el aviso silencioso de una corrección, y el intermediario de luz consulta al proveedor sin dejar ver la IP del teléfono (ADR-005).

Los sistemas externos se usan a través de su propia interfaz: el servicio de identidad para entrar con Google, con Apple o con un enlace por correo; el de notificaciones, solo para el aviso de una corrección; la Porphyria Drug List, cuya copia autorizada viaja en el paquete; el proveedor de datos de luz, y porphyria.lat para ampliar la información.
