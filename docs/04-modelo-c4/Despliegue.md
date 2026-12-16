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
| **GitHub** | Repositorio `dear-alina/porphy-app-latam` | GitHub Actions verifica en cada push a `main` la app ([`app.yml`](../../.github/workflows/app.yml): `npm run verify` y `expo-doctor`), las reglas ([`firestore-rules.yml`](../../.github/workflows/firestore-rules.yml): pruebas en el emulador) y el servicio ([`servicios.yml`](../../.github/workflows/servicios.yml): tipos y pruebas con cobertura) |
| **Expo Application Services** | Nube de Expo | EAS Build, perfil `preview`: compila la APK cuando cambia el código nativo. EAS Update, canal `preview`: guarda las actualizaciones de JavaScript |
| **Celular de la persona** | Android | App móvil, instalada desde la APK; Almacén del registro (caché del SDK de Firestore), Almacén clave-valor (MMKV), Archivos de la app y Widget del registro |
| **Google Cloud** | Región `southamerica-west1` (Santiago de Chile) | El proyecto `porphyapp-latam` |
| **Proyecto `porphyapp-latam`** | Proyecto de Google Cloud y Firebase | Servicio de PorphyApp (Cloud Run, servicio `luz`, Node 24), Firebase Hosting, Firestore `(default)` edición Standard, Cloud Storage e Identity Platform |

Los sistemas externos son Open-Meteo, fuera de Google Cloud, y porfiria.lat.

---

## 4. Direcciones

| Pieza | Dirección | Definida en |
|---|---|---|
| Servicio de PorphyApp | `https://luz-85337706571.southamerica-west1.run.app` | [`tecnologia/app/app.config.ts`](../../tecnologia/app/app.config.ts) |
| Firebase Hosting | `https://porphyapp-latam.web.app` (enlace de acceso y `/contenido/videos`) | [`tecnologia/firebase/firebase.json`](../../tecnologia/firebase/firebase.json), carpeta `public/` |
| Cloud Storage | `porphyapp-latam.firebasestorage.app` | [`tecnologia/servicios/src/account/firebase-admin.ts`](../../tecnologia/servicios/src/account/firebase-admin.ts) y la configuración de Firebase de la app |
| Open-Meteo | `https://api.open-meteo.com` | [`tecnologia/servicios/src/light/open-meteo.ts`](../../tecnologia/servicios/src/light/open-meteo.ts) |

---

## 5. Cómo se publica cada pieza

| Pieza | Cómo se publica | Quién |
|---|---|---|
| App móvil | Un push a `main` que toca `tecnologia/app/` lanza el flujo [`preview.yml`](../../tecnologia/app/.eas/workflows/preview.yml) de EAS: calcula el fingerprint nativo; si ya hay una APK con ese fingerprint, publica solo el JavaScript en el canal `preview`, y si no, compila una APK nueva (ADR-011). La app recibe la actualización al abrir | El equipo técnico |
| Reglas de Firestore y Storage | `firebase deploy --only firestore:rules,storage` desde `tecnologia/firebase/` | El equipo técnico |
| Firebase Hosting | `firebase deploy --only hosting` desde `tecnologia/firebase/` | El equipo técnico |
| Servicio de PorphyApp | `npm run deploy` en `tecnologia/servicios/`, que ejecuta `gcloud run deploy luz --source . --region southamerica-west1` | El equipo técnico |
| Configuración y correcciones | Se escriben en `app-config/current` y en `corrections` desde la consola de Firebase | El equipo técnico |

GitHub Actions solo verifica; no publica las reglas ni el servicio.

---
