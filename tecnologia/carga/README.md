# Prueba de carga (EQ-08)

Mide Cloud Run y Firestore con hasta 2 000 usuarios a la vez. Cada usuario sincroniza su día por la API REST de
Firestore y pide la luz de hoy cada unos 10 s. Uno de cada 20 intenta escribir el día de otra cuenta, y las reglas
tienen que responder 403.

La app usa el SDK de Firestore y no la API REST, así que la prueba mide el servidor y las reglas, no el SDK en cada
celular.

## Antes

- Un presupuesto en Google Cloud con aviso al 50, 90 y 100 %.
- El servicio `luz-carga`, con el proveedor falso para no gastar la cuota de Open-Meteo:
  `npm run deploy:carga` en `tecnologia/servicios`.
- `gcloud` con una sesión de una cuenta con permisos en `porphyapp-latam`.

## Correrla

```
node cuentas.mjs --crear 2000
k6 run -e PERFIL=humo -e LUZ_URL=<url de luz-carga> prueba.js
k6 run -e PERFIL=completo -e LUZ_URL=<url de luz-carga> prueba.js
```

- `humo`: 100 usuarios durante 3 min.
- `completo`: sube a 500 en 2 min, a 2 000 en 5 min, se mantiene 5 min y baja en 1 min.

Los tokens vencen en una hora: se crean justo antes de correr. Con `K6_WEB_DASHBOARD=true` y
`K6_WEB_DASHBOARD_EXPORT=resultados/reporte.html` k6 guarda además el reporte con las gráficas.

Los umbrales son `http_req_failed < 1 %` y `p(95) < 1 s` para la sincronización y para la luz, y ninguna escritura
ajena aceptada.

## Después

```
node cuentas.mjs --borrar 2000
gcloud run services delete luz-carga --region southamerica-west1 --project porphyapp-latam
```
