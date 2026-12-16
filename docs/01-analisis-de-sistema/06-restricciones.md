# Restricciones

| ID | Restricción | Descripción |
|---|---|---|
| RC01 | **Aplicación móvil** | El sistema se desarrolla como una aplicación con Expo (React Native). La primera versión es para Android y se instala como APK; la versión para iPhone y la publicación en las tiendas son de una versión posterior. |
| RC02 | **Funcionamiento sin conexión** | Los datos de la persona se guardan en el celular con Firestore y su caché persistente, que sincroniza cuando vuelve la red si la persona activó la copia en la nube. Lo que no se sincroniza (los borradores del alta y del día, los avisos elegidos y los ajustes) se guarda en un almacén clave-valor del celular (MMKV). |
| RC03 | **Servicio de identidad** | El acceso se hace con Google Cloud Identity Platform, con una cuenta de Google o con un enlace por correo, nunca con código ni contraseña. El acceso con Apple es de una versión posterior. |
| RC04 | **Nube de Google** | Los servicios del sistema se despliegan en Google Cloud, en el proyecto `porphyapp-latam` y la región `southamerica-west1`. |
| RC05 | **Contenido** | En la primera versión, el contenido va dentro de la app, es sintético y se actualiza con la app. El paquete firmado que la app descarga aparte, y la herramienta con la que se arma, son de una versión posterior. |
| RC07 | **Avisos** | Los recordatorios y los avisos los programa el propio celular, sin conexión. Las correcciones de contenido se leen de Firestore al abrir la app; no hay un servicio de notificaciones. |
| RC08 | **Fuentes externas** | El sistema se integra con un proveedor externo de datos de luz (Open-Meteo), a través del servicio de PorphyApp, y con la Porphyria Drug List, que viaja en el contenido. Cada una está detrás de su propia interfaz. |
| RC09 | **Datos sintéticos** | Fuera de las cuentas reales solo se usan datos sintéticos: las pruebas usan dobles en memoria y el emulador de Firebase, y la app de demostración no guarda nada al cerrarse. |
| RC10 | **Control de versiones** | El código fuente se gestiona con Git en un repositorio compartido, y la app se compila y se actualiza con EAS. |

RC06 (consola de contenido) se retiró; su número no se reutiliza.
