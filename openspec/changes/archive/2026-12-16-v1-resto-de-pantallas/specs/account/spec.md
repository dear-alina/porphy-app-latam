## MODIFIED Requirements

### Requirement: Borrar la cuenta
Al final de «App y cuenta» SHALL ir, en este orden, la fila plegable «Más opciones de la cuenta» y, como lo último de la
página, «Cerrar sesión» con su ícono. «Cerrar sesión» SHALL NOT llevar título de grupo ni texto debajo. Entre la fila
plegable y «Cerrar sesión» SHALL haber 24 dp y una línea divisoria, también con la fila abierta.

Dentro de la fila plegable SHALL estar «Borrar mi cuenta», en rojo, con su ícono y «Borra tus datos de este celular y de
la nube. No se puede deshacer.». La fila SHALL volver a plegarse al salir de «Perfil». Al tocar «Borrar mi cuenta»,
SHALL abrir un diálogo: «¿Borrar tu cuenta?», «Se borran tu cuenta y todos tus datos, también los de la nube. No se puede
deshacer.», con «Cancelar» y «Borrar cuenta» en rojo. El borrado SHALL necesitar conexión.

Al confirmar, la app SHALL pedir al servicio el borrado y esperar su respuesta mientras muestra «Borrando…» con un
indicador de progreso, en un diálogo que no se cierra al tocar fuera. Si el servicio responde que terminó, el celular
SHALL:
- borrar sus propios datos: el perfil, los días, las lesiones, las fotos, la caché y las preferencias;
- cerrar la sesión;
- mostrar el acceso con «Tu cuenta se borró.».

Si falla, SHALL mostrar un diálogo con el título «No se borró tu cuenta», el texto «No pudimos borrar tu cuenta. Intenta
otra vez.», «Cancelar» e «Intentar otra vez», y SHALL NOT borrar nada del celular. «Cancelar» SHALL NOT cambiar nada.

#### Scenario: Cerrar sesión al final
- **WHEN** la persona baja hasta el final de «App y cuenta»
- **THEN** ve «Más opciones de la cuenta» y, debajo, «Cerrar sesión» como lo último, sin el título «Sesión» y sin la
  línea «Tus datos se quedan en la nube y en este celular.»

#### Scenario: Con las opciones abiertas
- **WHEN** la persona abre «Más opciones de la cuenta»
- **THEN** «Borrar mi cuenta» queda encima de «Cerrar sesión», separados por 24 dp y una línea

#### Scenario: Borra su cuenta
- **GIVEN** Luis con la copia en la nube y fotos subidas
- **WHEN** abre «Más opciones de la cuenta», toca «Borrar mi cuenta» y confirma
- **THEN** su perfil, sus días, sus lesiones y sus fotos ya no están en la nube ni en el celular, su cuenta no existe, y
  ve el acceso con «Tu cuenta se borró.»

#### Scenario: Sin conexión
- **WHEN** Luis intenta borrar su cuenta sin conexión
- **THEN** la app dice que necesita conexión y no borra nada

#### Scenario: Cambia de idea
- **WHEN** Luis toca «Cancelar» en el diálogo
- **THEN** su cuenta y sus datos siguen igual
