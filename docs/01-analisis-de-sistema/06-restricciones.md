# Restricciones

| ID | Restricción | Descripción |
|---|---|---|
| RC01 | **Aplicación móvil** | El sistema debe desarrollarse como una aplicación para iOS y Android con Expo (React Native), publicada en las tiendas de ambos sistemas. |
| RC02 | **Funcionamiento sin conexión** | Los datos de la persona deben guardarse en el teléfono con Firestore y su caché persistente, que sincroniza cuando vuelve la red si la persona activó la copia en la nube. Lo que no se sincroniza (los borradores, el historial del ciclo y la copia de la tarjeta) se guarda en un almacén local del teléfono (MMKV). |
| RC03 | **Servicio de identidad** | El acceso debe hacerse con Google Cloud Identity Platform, con cuentas de Google o de Apple o con un enlace por correo, nunca con código ni contraseña. |
| RC04 | **Nube de Google** | Los servicios del sistema deben desplegarse en Google Cloud, con los datos de las personas y el contenido clínico en proyectos separados. |
| RC05 | **Contenido como paquete** | El contenido clínico debe publicarse como un paquete firmado que la app descarga aparte de las tiendas. Lo arma y lo firma el equipo técnico con una herramienta de publicación. |
| RC07 | **Avisos** | Los recordatorios debe programarlos el propio teléfono; el servicio de notificaciones solo se usa para avisar de una corrección de contenido. |
| RC08 | **Fuentes externas** | El sistema debe integrarse con un proveedor externo de datos de luz y con la Porphyria Drug List, cada uno a través de su propia interfaz. |
| RC09 | **Entornos separados** | Desarrollo, pruebas y producción deben ir en entornos separados, con solo datos sintéticos fuera de producción. |
| RC10 | **Control de versiones** | El código fuente debe gestionarse con Git en un repositorio compartido, y las versiones de la app deben compilarse y publicarse con EAS. |

RC06 (consola de contenido) se retiró; su número no se reutiliza.
