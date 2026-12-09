## Purpose

Lo que la persona decide sobre su cuenta desde «App y cuenta»: la copia en la nube, los celulares con su sesión y borrar
la cuenta con todos sus datos (RF-08, RF-09, HU26, CU-17, CU-18, EQ-02).

## ADDED Requirements

### Requirement: Copia en la nube después del alta
«App y cuenta» SHALL mostrar «Copia en la nube» con un interruptor y su estado:
- «Apagada · tus datos están solo en este celular»;
- «Encendida · al día»;
- «Encendida · se sube con conexión».

Toda la fila SHALL poder tocarse, y el interruptor SHALL anunciarse con su nombre y su estado. Encenderla SHALL guardar
la autorización con su fecha antes de enviar nada y subir lo que esté en el celular. Apagarla SHALL pedir confirmación
(«¿Apagar la copia?», «Lo que ya subió se queda en la nube. Lo nuevo se guarda solo en este celular.», con «Apagar» y
«Dejarla»). Con «Dejarla», el interruptor SHALL seguir encendido. Al confirmar, ningún dato nuevo SHALL salir del celular. La barra del registro
SHALL seguir diciendo la verdad sobre el guardado, como en `daily-log-sync`.

#### Scenario: Enciende la copia tarde
- **GIVEN** Luis terminó el alta sin la copia y tiene 10 días guardados
- **WHEN** enciende «Copia en la nube» con conexión
- **THEN** se guarda la autorización con su fecha, los 10 días suben y el estado pasa a «Encendida · al día»

#### Scenario: Apaga la copia
- **GIVEN** la copia encendida
- **WHEN** Luis la apaga y confirma
- **THEN** el día que guarda después dice «Guardado en el celular» y no sale del celular

### Requirement: Celulares con la sesión
«App y cuenta» SHALL mostrar «Celulares», con cada celular donde la cuenta tiene sesión:
- un nombre legible del modelo;
- «Este celular» en el actual;
- «Activo ahora» o «Activo por última vez el 30 ago».

Cada celular que no es este SHALL llevar «Cerrar sesión», con confirmación («¿Cerrar la sesión en ese celular?», «Se
cerrará la próxima vez que se abra con conexión, y se borrarán los datos que tiene.», con «Cerrar sesión» y «Cancelar»).
Al confirmar, el celular SHALL marcarse como cerrado en el servidor. Si no hay conexión, la app SHALL decir que hace falta
conexión en un aviso que se va solo, con «Reintentar», y no marcar nada.

Un celular marcado como cerrado, al abrirse con conexión o al recibir el cambio mientras está abierto, SHALL:
- cerrar su sesión;
- borrar del celular el perfil, los días, las lesiones con sus fotos y la caché;
- mostrar el acceso con «Se cerró tu sesión desde otro celular.».

Sin conexión, el celular anterior SHALL NOT poder saber que se cerró (RF-09). Un celular cerrado SHALL NOT poder escribir
días en la cuenta.

#### Scenario: Cierra el celular perdido
- **GIVEN** Ana entró en un celular nuevo y su celular anterior figura en «Celulares»
- **WHEN** toca «Cerrar sesión» en el anterior y confirma
- **THEN** el anterior aparece como cerrado, y al abrirse con conexión vuelve al acceso sin los datos de Ana

#### Scenario: Sin conexión
- **GIVEN** Ana sin conexión
- **WHEN** toca «Cerrar sesión» en otro celular
- **THEN** ve «Necesitas conexión para cerrar la sesión en otro celular.» con «Reintentar», y nada cambia

### Requirement: Borrar la cuenta
La última fila de «App y cuenta» SHALL ser «Borrar mi cuenta», en rojo. Al tocarla, SHALL abrir un diálogo: «¿Borrar tu
cuenta?», «Se borran tu cuenta y todos tus datos, también los de la nube. No se puede deshacer.», con «Cancelar» y
«Borrar cuenta» en rojo. El borrado SHALL necesitar conexión.

Al confirmar, la app SHALL pedir al servicio el borrado y esperar su respuesta mientras muestra «Borrando…» con un
indicador de progreso, en un diálogo que no se cierra al tocar fuera. Si el servicio responde que terminó, el celular
SHALL:
- borrar sus propios datos: el perfil, los días, las lesiones, las fotos, la caché y las preferencias;
- cerrar la sesión;
- mostrar el acceso con «Tu cuenta se borró.».

Si falla, SHALL mostrar un diálogo con el título «No se borró tu cuenta», el texto «No pudimos borrar tu cuenta. Intenta
otra vez.», «Cancelar» e «Intentar otra vez», y SHALL NOT borrar nada del celular. «Cancelar» SHALL NOT cambiar nada.

#### Scenario: Borra su cuenta
- **GIVEN** Luis con la copia en la nube y fotos subidas
- **WHEN** toca «Borrar mi cuenta» y confirma
- **THEN** su perfil, sus días, sus lesiones y sus fotos ya no están en la nube ni en el celular, su cuenta no existe, y
  ve el acceso con «Tu cuenta se borró.»

#### Scenario: Sin conexión
- **WHEN** Luis intenta borrar su cuenta sin conexión
- **THEN** la app dice que necesita conexión y no borra nada

#### Scenario: Cambia de idea
- **WHEN** Luis toca «Cancelar» en el diálogo
- **THEN** su cuenta y sus datos siguen igual

### Requirement: Releer la privacidad y los términos
«App y cuenta» SHALL mostrar «Privacidad y términos», con «Aceptados el 3 dic 2026» y «Leer», que abre los textos de la
versión aceptada sin pedir aceptarlos otra vez.

#### Scenario: Relee los términos
- **WHEN** Ana toca «Leer» en «Privacidad y términos»
- **THEN** ve la política y los términos que aceptó, sin botón «Acepto»
