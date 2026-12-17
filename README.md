# PorphyApp · Latinoamérica

## Descripción

PorphyApp acompaña a las personas con porfiria en su día a día. Les ayuda a identificarse en una
emergencia, a llevar un registro de cómo se sienten, a encontrar información fiable sobre su tipo
de porfiria y a sentirse parte de una comunidad.

No diagnostica, no interpreta síntomas y no recomienda tratamientos.

## Caso de estudio

La **_porfiria_** es una enfermedad rara que no avisa. Quien la tiene puede pasar semanas estable y,
de pronto, sufrir una crisis que deja secuelas si no se atiende a tiempo y bien. Se estima que
afecta a cerca de 1 de cada 25.000 personas, tanto en Estados Unidos como en Argentina, el país de
donde salen casi todos los datos de Latinoamérica; aplicado a la región, serían unas 30.000
personas ([StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK537178/);
[Agnese, 2019](https://biomed.uninet.edu/2019/n2/agnese.html)).

Esas personas no están solas. UPA Latinoamérica, a través de [porfiria.lat](https://porfiria.lat),
ya reúne a pacientes, familias y especialistas de la región en una comunidad viva: se encuentran,
comparten lo que viven y se cuidan entre sí. Es esa misma comunidad la que ha contado qué necesita
de una app, y sus testimonios son la base de los requisitos de esta documentación. PorphyApp no
llega a buscar a sus usuarios: nace dentro de un grupo que ya la espera, que conoce de primera mano
el problema y que tiene en UPA un canal directo para recibirla, probarla y hacerla crecer.

Lo que la comunidad no puede resolver por sí sola es el seguimiento. Entre una consulta y la
siguiente nadie registra cómo evoluciona la persona, y lo poco que se sabe queda repartido entre
informes, recetas, análisis y su propia memoria. Ese vacío pesa sobre todo en el momento más
delicado. Cuando llega una crisis, la persona suele estar ante un equipo médico que no conoce su
caso, y a veces ni la enfermedad. Tiene que explicar qué tipo de porfiria tiene, qué la protege y
qué la pone en riesgo, y reconstruir qué pudo desencadenar el ataque, justo cuando menos fuerzas
tiene para hacerlo.

PorphyApp parte de esa necesidad: reunir en un solo lugar, siempre a mano, la información que
permite a cualquier médico entender de inmediato la condición de la persona, y acompañarla en su día a
día para que el registro sea continuo y no dependa de recordar. Este es el problema que se toma como
caso de estudio para el curso de Arquitectura de Software (IS488), y la documentación que sigue explica, paso a
paso, cómo se construye a partir de él la arquitectura de la app, respetando el ciclo de vida de desarrollo de software.

## Qué hay en cada carpeta

- [`docs/00-contexto/`](docs/00-contexto/): la visión, el alcance y el glosario. Es el punto de
  partida.
- [`docs/01-analisis-de-sistema/`](docs/01-analisis-de-sistema/): quién usa la app, sus historias, los requisitos y las decisiones.
- [`docs/02-arquitectura-software/`](docs/02-arquitectura-software/): cómo se organiza el sistema a grandes rasgos.
- [`docs/03-diseño-de-software/`](docs/03-diseño-de-software/): el diseño de los módulos y de cada pantalla, y la verificación de calidad.
- [`docs/04-modelo-c4/`](docs/04-modelo-c4/): los diagramas de arquitectura, del más general al más detallado.
- [`docs/05-validacion/`](docs/05-validacion/): los resultados de las pruebas: la cobertura, los flujos de Maestro en un
  celular real y la prueba de carga con k6 para 2 000 personas a la vez, con sus reportes.
- [`tecnologia/app/`](tecnologia/app/): la app Android, hecha con Expo y organizada con MVVM por
  funcionalidades. Tiene el acceso con Google o con un enlace por correo, el alta, el registro diario con sus
  lesiones de la piel, Cuidados con los tratamientos y sus avisos, la tarjeta de urgencias, la exportación del
  registro, la luz del día, la consulta de fármacos, Mi porfiria con sus vídeos, la Comunidad, el Perfil con la
  copia y las fotos en la nube, el widget y la actualización obligatoria. Funciona sin conexión.
  Sus pruebas de punta a punta con Maestro están en [`tecnologia/app/.maestro/`](tecnologia/app/.maestro/).
- [`tecnologia/firebase/`](tecnologia/firebase/): las reglas de Firestore y de Cloud Storage, con sus pruebas en
  el emulador, y el sitio de Firebase Hosting: la página de PorphyApp en [porphyapp.lat](https://porphyapp.lat), con la
  descarga de la APK y la API en Swagger, la página del enlace de acceso y los vídeos.
- [`tecnologia/servicios/`](tecnologia/servicios/): el servicio de PorphyApp en Cloud Run, que da la luz del día,
  borra la cuenta y cierra la sesión en otros celulares.
- [`tecnologia/carga/`](tecnologia/carga/): la prueba de carga con k6 contra Firestore y el servicio, y los pasos
  para repetirla.
- [`openspec/`](openspec/): las especificaciones vigentes de lo implementado y los cambios ya archivados.
- [`.github/workflows/`](.github/workflows/): la verificación de la app, de las reglas y del servicio en GitHub
  Actions, en cada push a `main`.
- [`tecnologia/app/.eas/workflows/`](tecnologia/app/.eas/workflows/): el flujo de EAS que, en cada push a
  `main`, publica una actualización por internet o compila una APK nueva si cambió el código nativo.
- [`.githooks/`](.githooks/): la misma verificación en local, antes de cada push, solo de lo que se sube.
- [`img/`](img/fuentes-svg/): los diagramas, con sus archivos editables en `img/fuentes-svg/`, y los logos.

## Datos académicos

<table align="center">
  <tr>
    <td align="center" valign="middle">
      <img src="img/logos/porfirias-unidas-lat.webp" alt="Porfirias Unidas Latinoamérica" width="250">
    </td>
    <td valign="middle" nowrap>
      <b>Nombre:</b> Alina Karie Arango Silva<br>
      <b>Curso:</b> Arquitectura de Software<br>
      <b>Semestre:</b> 2026-II<br>
      <b>Carrera:</b> Ingeniería de Sistemas<br>
      <b>Escuela:</b> Escuela Profesional de Ingeniería de Sistemas<br>
      <b>Universidad:</b> Universidad Nacional de San Cristóbal de Huamanga
    </td>
    <td align="center" valign="middle">
      <img src="img/logos/logo-unsch.png" alt="Universidad Nacional de San Cristóbal de Huamanga" width="130">
    </td>
  </tr>
</table>
