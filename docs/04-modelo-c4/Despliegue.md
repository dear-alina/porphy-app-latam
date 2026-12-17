# Despliegue de PorphyApp

> **Proyecto:** PorphyApp · **Entorno:** el proyecto `porphyapp-latam` de Google Cloud  
> **Modelo:** C4 · Vista de despliegue · **Versión:** 2.0

---

## 1. Objetivo

Esta vista muestra dónde se ejecuta cada contenedor del nivel 2: en el celular de la persona, en el proyecto
de Google Cloud, en Expo Application Services o en GitHub. Usa los mismos nombres que el nivel 2.

Solo dibuja lo que está desplegado. No hay redes, balanceadores ni réplicas propias: Cloud Run, Firestore y
Cloud Storage los administra Google.

Está dirigida al equipo técnico y a quienes operen los servicios. Complementa
`Nivel2-DiagramadeContenedores.md`.

---

## 2. Diagrama

![Despliegue de PorphyApp](../../img/despliegue.png)

> Archivo editable: `img/fuentes-svg/despliegue.drawio`

Solo se dibujan las comunicaciones que salen de un nodo. Las que ocurren dentro de cada nodo están en el nivel 2.

---

## 3. Nodos

| Nodo | Tipo | Qué se ejecuta allí |
|---|---|---|
| **GitHub** | Repositorio `dear-alina/porphy-app-latam` | GitHub Actions verifica en cada push a `main` la app ([`app.yml`](../../.github/workflows/app.yml): tipos, lint, pruebas con cobertura y `expo-doctor`), las reglas ([`firestore-rules.yml`](../../.github/workflows/firestore-rules.yml): pruebas en el emulador con la cobertura de las reglas) y el servicio ([`servicios.yml`](../../.github/workflows/servicios.yml): tipos y pruebas con cobertura) |
| **Expo Application Services** | Nube de Expo | EAS Build, perfil `preview`: compila la APK cuando cambia el código nativo. EAS Update, canal `preview`: guarda las actualizaciones de JavaScript |
| **Celular de la persona** | Android | App móvil, instalada desde la APK; Almacén del registro (caché del SDK de Firestore), Almacén clave-valor (MMKV), Archivos de la app y Widget del registro |
| **Google Cloud** | Región `southamerica-west1` (Santiago de Chile) | El proyecto `porphyapp-latam` |
| **Proyecto `porphyapp-latam`** | Proyecto de Google Cloud y Firebase | Servicio de PorphyApp (Cloud Run, servicio `luz`, Node 24), Firebase Hosting, Firestore `(default)` edición Standard, Cloud Storage e Identity Platform |

Los sistemas externos son Open-Meteo, fuera de Google Cloud, y porfiria.lat.

---

## 4. Direcciones

| Pieza | Dirección | Definida en |
|---|---|---|
| Página de PorphyApp | `https://porphyapp.lat`: la página con el QR, `/descargar` (la APK), `/api/` (el contrato OpenAPI en Swagger) y `/v1/**` (el servicio de PorphyApp) | [`tecnologia/firebase/firebase.json`](../../tecnologia/firebase/firebase.json), carpeta `public/` |
| Servicio de PorphyApp | `https://luz-85337706571.southamerica-west1.run.app` | [`tecnologia/app/app.config.ts`](../../tecnologia/app/app.config.ts) |
| Firebase Hosting | `https://porphyapp-latam.firebaseapp.com` (destino del enlace de acceso) y `https://porphyapp-latam.web.app` | [`tecnologia/app/app.config.ts`](../../tecnologia/app/app.config.ts) y [`tecnologia/firebase/firebase.json`](../../tecnologia/firebase/firebase.json) |
| Cloud Storage | `porphyapp-latam.firebasestorage.app` | [`tecnologia/servicios/src/account/firebase-admin.ts`](../../tecnologia/servicios/src/account/firebase-admin.ts) y la configuración de Firebase de la app |
| Open-Meteo | `https://api.open-meteo.com` | [`tecnologia/servicios/src/light/open-meteo.ts`](../../tecnologia/servicios/src/light/open-meteo.ts) |

---

## 5. Dominio, DNS y CDN

El dominio `porphyapp.lat` está registrado en GoDaddy, que también guarda su DNS. El registro A de `@` apunta
a `199.36.158.100`, la dirección de Firebase Hosting, y un TXT `hosting-site=porphyapp-latam` prueba que el
dominio es del proyecto. `www.porphyapp.lat` es un CNAME a `porphyapp-latam.web.app`, y Hosting lo redirige
con un 301 a `porphyapp.lat`. Firebase emite y renueva solo los certificados HTTPS de los dos nombres.

Firebase Hosting sirve todo desde su CDN, con copias en los puntos de presencia de Google. El tiempo de caché
se fija en `firebase.json`:

| Ruta | Caché | Por qué |
|---|---|---|
| `/` | 5 minutos | Un cambio de la página se ve pronto |
| `/contenido/**` | 7 días | Los vídeos casi no cambian y pesan |
| `/apk/porphyapp.apk` | `no-cache` | Cada descarga revisa que sea la última APK |
| `/v1/**` | La que diga el servicio | Hosting lo pasa a Cloud Run sin cambiarlo |

La página revisa el dominio. En `porphyapp-latam.firebaseapp.com` y `porphyapp-latam.web.app` muestra solo el
aviso del enlace de acceso, porque allí vuelve el enlace del correo. En `porphyapp.lat` muestra la página
con el QR.

La APK no se guarda en el repositorio. Antes de publicar Hosting se descarga desde EAS a
`tecnologia/firebase/public/apk/porphyapp.apk`.

---

## 6. Cómo se publica cada pieza

| Pieza | Cómo se publica | Quién |
|---|---|---|
| App móvil | Un push a `main` que toca `tecnologia/app/` lanza el flujo [`preview.yml`](../../tecnologia/app/.eas/workflows/preview.yml) de EAS: calcula el fingerprint nativo; si ya hay una APK con ese fingerprint, publica solo el JavaScript en el canal `preview`, y si no, compila una APK nueva (ADR-011). La app recibe la actualización al abrir | El equipo técnico |
| Reglas de Firestore y Storage | `firebase deploy --only firestore:rules,storage` desde `tecnologia/firebase/` | El equipo técnico |
| Firebase Hosting | Se baja la APK de EAS a `public/apk/` y se ejecuta `firebase deploy --only hosting` desde `tecnologia/firebase/` | El equipo técnico |
| Servicio de PorphyApp | `npm run deploy` en `tecnologia/servicios/`, que ejecuta `gcloud run deploy luz --source . --region southamerica-west1` | El equipo técnico |
| Configuración y correcciones | Se escriben en `app-config/current` y en `corrections` desde la consola de Firebase | El equipo técnico |

GitHub Actions solo verifica; no publica las reglas ni el servicio.

---
