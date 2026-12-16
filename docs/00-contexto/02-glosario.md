# Glosario

## La enfermedad

La porfiria agrupa nueve enfermedades raras. En todas falla un paso de la producción del grupo hemo, un componente de la sangre.

Las porfirias agudas (o hepáticas) son AIP, VP, HCP y ADP. Pueden causar crisis, desencadenadas sobre todo por algunos medicamentos, el ayuno, las hormonas y el estrés.

Las porfirias cutáneas son PCT, CEP, HEP, EPP y XLP. Afectan a la piel cuando recibe luz.

AIP significa porfiria aguda intermitente.

VP significa porfiria variegata.

HCP significa coproporfiria hereditaria.

ADP significa porfiria por déficit de ALA deshidratasa.

PCT significa porfiria cutánea tarda.

CEP significa porfiria eritropoyética congénita.

HEP significa porfiria hepatoeritropoyética.

EPP significa protoporfiria eritropoyética.

XLP significa protoporfiria ligada al cromosoma X.

Una crisis (o ataque) es un episodio de dolor intenso y síntomas neurológicos propio de las porfirias agudas.

Una persona sin diagnóstico está en estudio, sin un tipo confirmado. Elige su familia (aguda o cutánea) y ve solo información general.

## La app

El acceso permite entrar con Google, Apple o un enlace por correo. Nunca pide código ni contraseña. La primera versión es para Android y usa Google y el enlace por correo; el acceso con Apple se implementa en una versión posterior.

El tipo es la porfiria de la persona, una de las nueve. Cada persona tiene uno solo. Puede tener además otras enfermedades, que la app lleva aparte de la porfiria.

La tarjeta de urgencias es la pantalla que identifica a la persona y su enfermedad ante quien la atiende.

El registro diario recoge lo que la persona anota de su día, con las preguntas de su tipo.

Mis patrones es la vista que mostrará cómo cambia el propio registro con el tiempo, sin interpretarlo. Queda para una versión posterior.

El contenido es lo que la app muestra y no escribe la persona: los campos del registro de cada tipo, los textos de «Mi porfiria», los vídeos, la lista de fármacos, los eventos, la configuración del país y la política de privacidad y los términos. Incluye los once perfiles (nueve tipos y dos familias), para que tenerlo no revele el tipo de nadie. En la primera versión va dentro de la app y es sintético: tiene la forma del contenido real, pero no es texto clínico.

El paquete de contenido es ese mismo contenido, armado y firmado por el equipo técnico solo con textos aprobados por el comité de especialistas, que la app descarga aparte. Es de una versión posterior, igual que la herramienta de publicación con la que se arma.

Un campo propio es una pregunta que la persona añade a su registro cuando la que necesita no está en la lista de su tipo. Se queda en los días siguientes hasta que la quita.

Una lesión es una lesión o reacción de la piel que dura varios días. La persona la sigue día a día, con fotos, hasta que la cierra.

El widget es el cuadro que la persona pone en la pantalla de inicio de su celular Android. Dice si ya registró hoy y abre el registro, sin mostrar nada de lo anotado.

Una funcionalidad es una parte reconocible de la app, como el registro diario o la tarjeta de urgencias. En el código, cada una tiene una carpeta con su pantalla, ViewModel, reglas y datos.

El ViewModel es el hook de React que guarda el estado de una pantalla y le da sus comandos en PorphyApp.

Sin conexión significa que la app funciona sin señal. Lo anotado se guarda en el celular y, si la copia en la nube está activa, se sincroniza cuando vuelve.

La copia en la nube guarda los datos de la persona en el servidor de PorphyApp para no perderlos si cambia de celular. Es opcional: se autoriza en una casilla aparte al aceptar los términos del alta, o después en «App y cuenta» de Perfil. Sin ella, nada sale del celular.

Las fotos en la nube son la copia de las fotos de la piel. Piden un consentimiento propio, aparte de la copia en la nube y revocable, y se cifran en el celular antes de salir.

Los celulares con la sesión son los celulares donde la cuenta está abierta. La persona los ve en Perfil y puede cerrar la sesión en los otros.

Una actualización es un cambio de la app que se descarga al abrirla, sin instalar una APK nueva. Solo un cambio en el código nativo pide una APK nueva.

La configuración remota es lo que el equipo técnico cambia sin publicar una versión: la versión mínima de la app y las funciones encendidas. Con una versión mínima, la actualización obligatoria deja pasar solo a quien tiene esa versión o una más nueva. Las funciones que se pueden apagar son los vídeos, la comunidad, el widget y la consulta de fármacos.

Un aviso de corrección le dice a la persona, al abrir la app, que se corrigió un texto clínico de su tipo, qué cambió y cuándo.

El servicio de PorphyApp es el servicio en Google Cloud que da la luz del día, borra la cuenta y cierra la sesión en otros celulares.

La configuración por país reúne los datos que cambian entre países: los números de emergencias, la edad mínima para tener cuenta y la división territorial con sus niveles obligatorios. Va en el contenido.

## Personas y normas

UPA Latinoamérica (Porfirias Unidas Latinoamérica) es la organización de pacientes que impulsa PorphyApp en la región (porfiria.lat).

El comité de especialistas reúne a los médicos que revisan y aprueban la información clínica antes de publicarla.

El equipo técnico desarrolla PorphyApp, la publica y escribe la configuración remota y las correcciones.

La ley de datos personales regula su uso en cada país (en Perú, la Ley N.º 29733 y su reglamento).

Un dato sensible tiene mayor protección legal, como los de salud. Su uso requiere un permiso expreso y aparte.

El número de emergencias corresponde a urgencias médicas en cada país (en Perú, el 106 del SAMU).

## Siglas de la documentación

HU significa historia de usuario.

RF / RNF significa requisito funcional / no funcional.

CU significa caso de uso.

ADR significa decisión de arquitectura.

C4 representa la arquitectura en cuatro niveles: contexto, contenedores, componentes y código.
