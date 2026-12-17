# PorphyApp · Latinoamérica

## Descripción

PorphyApp es una aplicación diseñada para acompañar a las personas con porfiria en su vida cotidiana y facilitar el acceso a información relevante sobre su condición. Permite registrar síntomas, consultar información relacionada con su tipo de porfiria y disponer de una tarjeta de emergencia con datos médicos esenciales, incluso sin conexión a internet. Además, busca fortalecer el vínculo entre pacientes, familiares y su comunidad.

PorphyApp es una herramienta de apoyo y organización de información. No realiza diagnósticos, no interpreta síntomas ni recomienda tratamientos.

## Caso de estudio

La **porfiria** es un grupo de enfermedades raras que pueden provocar crisis agudas y complicaciones importantes si no reciben una atención adecuada y oportuna. Se estima que afecta aproximadamente a 1 de cada 25 000 personas. Tomando como referencia esta prevalencia y las estimaciones disponibles para la región, se calcula que alrededor de 30 000 personas podrían vivir con porfiria en Latinoamérica ([StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK537178/); [Agnese, 2019](https://biomed.uninet.edu/2019/n2/agnese.html)).

En Latinoamérica, UPA Latinoamérica, a través de [porfiria.lat](https://porfiria.lat), reúne a pacientes, familiares y especialistas que comparten experiencias, información y apoyo. Esta comunidad constituye el punto de partida del proyecto: sus necesidades y testimonios permiten comprender las dificultades que enfrentan los pacientes e identificar los requisitos de la aplicación. PorphyApp busca responder a esas necesidades desde una comunidad que ya existe y que puede participar en su validación y evolución.

Una de las principales dificultades identificadas es la falta de continuidad en el seguimiento de los pacientes. Entre consultas médicas, la evolución de los síntomas, los tratamientos y otros datos relevantes suelen quedar dispersos entre documentos, recetas, resultados de análisis y recuerdos del propio paciente.

Esta situación se vuelve especialmente crítica durante una emergencia. El paciente puede ser atendido por personal médico que desconoce su historial e incluso tiene poco conocimiento sobre la porfiria. En ese momento, comunicar el tipo de porfiria, los factores de riesgo, los medicamentos que debe evitar y otros antecedentes relevantes puede resultar difícil, especialmente durante una crisis.

Frente a este escenario, **PorphyApp busca centralizar la información del paciente y facilitar su acceso cuando más se necesita**, además de ofrecer un registro continuo de síntomas y tratamientos que no dependa únicamente de la memoria del usuario.

Este problema constituye el caso de estudio del curso de **Arquitectura de Software (IS488)**. A partir de las necesidades identificadas, la documentación desarrolla progresivamente el análisis, diseño y construcción de la arquitectura de PorphyApp, siguiendo las etapas del ciclo de vida del desarrollo de software.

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
