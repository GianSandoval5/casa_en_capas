<!-- mobile-factory:hero -->
<div align="center">

# Casa en Capas

### Revisa cada zona de tu hogar.

<img src="docs/media/casa-en-capas-linkedin-1920x1080.jpg" width="850" alt="Ilustración promocional de una cocina y el panel de Casa en Capas" />


[![React Native CI](https://github.com/GianSandoval5/casa_en_capas/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/GianSandoval5/casa_en_capas/actions/workflows/ci.yml)
[![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo)](https://docs.expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react)](https://reactnative.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[Problema](#problema) · [Funciones](#funcionalidades) · [Instalación](#instalación) · [MobileLab](#mobilelab-local) · [Pruebas](#calidad-y-pruebas) · [Arquitectura](#arquitectura)

</div>

## Problema

El desgaste del hogar suele aparecer por capas: una unión húmeda, pintura levantada o un sello vencido se anotan por separado y terminan sin seguimiento. **Casa en Capas** organiza inspecciones breves por zona, permite anotar acciones y conserva un estado claro desde la observación hasta la verificación.

El proyecto usa únicamente semillas sintéticas. Sirve para organización preventiva y no sustituye una inspección técnica, un diagnóstico profesional ni documentación de seguros.

## Funcionalidades

- Panel con avance global de revisiones y acciones pendientes.
- Mapa filtrable de cocina, dormitorio, sala, baño, estudio y exterior.
- Registro validado de zonas, foco de cuidado, capas revisables y urgencia.
- Flujo completo: observada → planificada → resuelta, con reglas de consistencia.
- Plan de cuidado en tres fases: inspeccionar, intervenir y verificar.
- Resumen por zona, alertas urgentes y casos resueltos.
- Estados de carga, error y vacío; reintento; diseño adaptable hasta tablet.
- Etiquetas, roles, estados y progreso accesibles para TalkBack y VoiceOver.
- CRUD HTTP persistente mediante la Data API SQLite local de [MobileLab](https://github.com/GianSandoval5/MobileLab).

## Recorrido de dos minutos

1. En la demo inicial, dos de las tres capas están revisadas. Abre **Mapa de zonas → Cocina principal** y marca **Unión del lavadero**.
2. Pulsa **Planificar zona**. Las revisiones quedan bloqueadas. El panel mostrará un 100 % revisado y el resumen aún mostrará las dos urgencias de la cocina.
3. En **Plan de cuidado**, completa una acción o añade una nueva en la fase que corresponda. La lista es global e independiente de las zonas.
4. Tras verificar el resultado, vuelve a la cocina y pulsa **Marcar como resuelta**. Las dos urgencias dejan de aparecer en el resumen. La ficha conserva las marcas como historial.

## Capturas e imagen

La composición promocional fiel a las funciones implementadas está en [`docs/media/casa-en-capas-linkedin-1920x1080.jpg`](docs/media/casa-en-capas-linkedin-1920x1080.jpg). La portada es una ilustración promocional.

## Stack y versiones

| Tecnología | Versión |
|---|---:|
| Expo SDK | 58.1.5 |
| React Native | 0.88.2 |
| React | 19.3.0 |
| TypeScript | 6.0.3 |
| Node.js | 22.13+ en CI y 24.24.0 en verificación local |
| Jest | 30.5.2 |
| MobileLab CLI | 1.1.0 |

Las versiones de Expo y React Native se validan con `npx expo install --check`. MobileLab se fija a 1.1.0 en la prueba de integración.

## Requisitos

- Node.js 22.13+ o 24.3+ LTS y npm.
- Android Studio, un emulador Android o Expo Go compatible.
- Python 3 para la verificación de integración.
- MobileLab CLI 1.1.0 para el sandbox persistente.

## Instalación

Abre una terminal en la carpeta donde guardas tus proyectos. Clona el repositorio y ejecuta el resto de los comandos en la raíz de `casa_en_capas`, donde está [package.json](package.json).

```bash
git clone https://github.com/GianSandoval5/casa_en_capas.git
cd casa_en_capas
npm ci --ignore-scripts
```

Descarga MobileLab 1.1.0 desde sus [releases oficiales](https://github.com/GianSandoval5/MobileLab/releases/tag/v1.1.0), verifica el archivo con `SHA256SUMS`, renómbralo como `mobilelab` y colócalo en `PATH`. En Linux x86-64 puedes hacerlo desde la raíz del proyecto con estos comandos.

```bash
base=https://github.com/GianSandoval5/MobileLab/releases/download/v1.1.0
mkdir -p "$HOME/.local/bin"
(
  set -e
  tmp=$(mktemp -d)
  cd "$tmp"
  curl -fLsS "$base/mobilelab-linux-amd64" -o mobilelab-linux-amd64
  echo "263305e2a0168d01af3334b5a62029e85bf0b319c20d343b35f4b3573459f953  mobilelab-linux-amd64" | sha256sum -c -
  install -m 755 mobilelab-linux-amd64 "$HOME/.local/bin/mobilelab"
)
export PATH="$HOME/.local/bin:$PATH"
```

Inicia el servicio desde la carpeta que contiene [mobilelab.yaml](mobilelab.yaml).

```bash
mobilelab start --headless
```

Abre otra terminal en la raíz de `casa_en_capas` y deja MobileLab en ejecución en la primera.

```bash
npm start
```

Para Android, también puedes usar `npm run android`. El proceso local de MobileLab debe permanecer activo mientras la app usa el sandbox.

## MobileLab local

[MobileLab](https://github.com/GianSandoval5/MobileLab) 1.1.0 aporta una Data API HTTP respaldada por SQLite para desarrollo y CI. No requiere cuenta ni una URL cloud.

Los recursos se declaran en [`mobilelab/data.yaml`](mobilelab/data.yaml):

| Recurso | Ruta | Operaciones |
|---|---|---|
| Zonas | `/api/home-zones` | GET, PUT por id, DELETE por id |
| Acciones | `/api/care-actions` | GET, PUT por id |

Las semillas de [`mobilelab/seeds`](mobilelab/seeds) son demostrativas y no contienen información real. El cliente usa HTTP normal; los SDK de eventos de MobileLab no son clientes de base de datos.

### URL por plataforma

| Entorno | `EXPO_PUBLIC_MOBILELAB_URL` |
|---|---|
| Emulador Android | `http://10.0.2.2:4566` |
| Simulador iOS | `http://127.0.0.1:4566` |
| Web / escritorio | `http://127.0.0.1:4566` |
| Dispositivo físico | `http://IP_LAN_DE_TU_EQUIPO:4566` |

Crea un `.env.local` con `EXPO_PUBLIC_MOBILELAB_URL=http://127.0.0.1:4566` cuando necesites sobrescribir el valor por defecto. Las variables `EXPO_PUBLIC_*` se incluyen en el bundle: nunca coloques secretos allí. Para un equipo físico, cambia temporalmente `server.host` de `127.0.0.1` a la IP LAN de tu equipo, reinicia el CLI, usa esa misma IP en la app y limita el acceso a una red confiable.

Tras cambiar el entorno, reinicia Metro con `npx expo start --clear`. Comprueba `curl http://127.0.0.1:4566/api/home-zones` desde el equipo con la configuración inicial. Para Android físico por USB también puedes usar `adb reverse tcp:4566 tcp:4566` y apuntar la aplicación a `http://127.0.0.1:4566`. Limita HTTP al desarrollo. Una compilación nativa puede restringir tráfico local y requerir ajustes exclusivos del perfil de desarrollo.

### Persistencia real

Al arrancar, MobileLab crea `mobilelab/data.db` y aplica semillas a colecciones vacías. Si eliminas todas las zonas, las semillas de esa colección pueden reaparecer al reiniciar. Consulta `mobilelab db status` y la [especificación de la API](https://github.com/GianSandoval5/MobileLab/blob/master/docs/data-api.md). Usamos PUT con ID estable tanto para crear como para reemplazar. DELETE de zona no afecta al plan global.


```bash
python3 scripts/verify_mobilelab.py
```

El script crea un directorio y puerto temporales, compila el adaptador TypeScript, escribe zonas y acciones por HTTP, detiene MobileLab, lo inicia otra vez, confirma la persistencia SQLite y elimina la zona de prueba. Los archivos `.db`, `.db-*`, `.state.json`, claves y datos reales están excluidos de Git.

## Calidad y pruebas

```bash
npx prettier --check App.tsx index.ts src test tool
npm run typecheck
npx eslint --config tool/eslint.config.mjs App.tsx src test tool/integration.ts
npm audit --omit=dev --audit-level=high
npx expo install --check
npm test -- --ci --coverage --runInBand
npx expo export --platform android
python3 scripts/run_mobilelab_checks.py .
```

Las pruebas cubren reglas de dominio, serialización, adaptador HTTP simulado, códigos de error, red, estado y el flujo crítico de registro. Descarga `android-expo-bundle` desde una [ejecución de CI aprobada](https://github.com/GianSandoval5/casa_en_capas/actions/workflows/ci.yml). Contiene la exportación de Expo para Android con bytecode Hermes y metadatos. Un APK instalable requiere una compilación nativa adicional.

## Arquitectura

```text
src/features/homecare/
├── domain/        # entidades, reglas y contrato de repositorio
├── data/          # DTO y adaptador MobileLab inyectable
└── presentation/  # store observable y seis vistas
```

`App.tsx` compone las dependencias. `HomeCareStore` conoce solo `HomeCareRepository`; las pruebas sustituyen el adaptador HTTP por `MemoryRepository`. Esta separación permite migrar sin tocar las reglas ni la interfaz.

## De sandbox a producción

MobileLab es un sandbox local de desarrollo/CI, no un backend alojado. Consulta la [guía de integración remota](docs/integracion-remota.md). Para producción sigue estos pasos.

1. Implementa `HomeCareRepository` contra una API autenticada y desplegada.
2. Define autorización por usuario, cifrado, retención, copias de seguridad y observabilidad.
3. Convierte las variables por entorno en configuración de build sin colocar secretos en el cliente.
4. Añade sincronización y resolución de conflictos si habrá uso sin conexión.
5. Conserva el adaptador MobileLab para pruebas deterministas.

## Limitaciones y hoja de ruta

- Requiere el proceso MobileLab local activo; no sincroniza entre dispositivos.
- No adjunta fotos, documentos ni geolocalización.
- No ofrece autenticación, colaboración ni copia cloud.
- Próximos pasos: historial de costos, exportación portable, adjuntos opcionales y recordatorios del sistema.

## Comunidad, seguridad y licencia

Consulta [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [SECURITY.md](SECURITY.md) y [CHANGELOG.md](CHANGELOG.md). El código original se distribuye con licencia [MIT](LICENSE); consulta los [avisos de dependencias](THIRD_PARTY_NOTICES.md).

## Conecta con Gian Sandoval

Si este proyecto te resulta útil, una ⭐ ayuda a que más personas lo encuentren.

---

**Gian Sandoval — Arquitecto Mobile**

[GitHub](https://github.com/GianSandoval5) · [LinkedIn](https://www.linkedin.com/in/giansandoval/) · [Web](https://giansandoval.com)
