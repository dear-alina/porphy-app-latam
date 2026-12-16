// Guarda el reporte de cobertura de las reglas de Firestore que arma el emulador después de los tests.
// Se corre dentro de `firebase emulators:exec` (script `test:coverage`); el CI lo sube como artefacto.
const { mkdirSync, writeFileSync } = require('node:fs');

const base = 'http://127.0.0.1:8080/emulator/v1/projects/demo-porphyapp:ruleCoverage';

async function main() {
  mkdirSync('coverage', { recursive: true });
  for (const ext of ['.html', '']) {
    const res = await fetch(base + ext);
    if (!res.ok) throw new Error(`El emulador respondió ${res.status} al pedir la cobertura`);
    writeFileSync(`coverage/firestore-rules${ext || '.json'}`, await res.text());
  }
  console.log('Cobertura de las reglas en coverage/firestore-rules.html');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
