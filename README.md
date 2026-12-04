# Mis Garantías

El objetivo de esta aplicación es poder mantener las garantías de mis compras y productos.

Será una aplicación enteramente local con SQLite por ahora.

# Este es el stack de tecnologías que voy a utilizar.

- React Native
- Expo
- TypeScript
- Expo Router
- Expo SQLite - https://docs.expo.dev/versions/latest/sdk/sqlite/
- Expo Secure Store
- Expo Location
- Expo Camera
- Expo FileSystem
- Expo Crypto
- Zustand
- React Query

## Patron y arquitectura

- Los módulos de negocio contienen entidades y reglas de dominio. Las entidades reciben el ID y las fechas como datos de entrada y las reglas compartidas viven en `src/shared/domain`.
- Expo Router mantiene las rutas y el layout en `src/app`. Las pantallas de ejemplo viven en `src/starter/presentation/pages`.
- Los repositorios de cada módulo usan Expo SQLite. `getRepositories()` en `src/app.composition.ts` abre y migra la base local la primera vez que se solicita. Los casos de uso y las pantallas de garantías siguen pendientes.
- La [skill de arquitectura limpia](.agents/skills/arquitectura-limpia/SKILL.md) explica las convenciones del proyecto.

## Verificación

Con Node.js 24, instala las dependencias con `npm ci` y ejecuta:

```sh
npm run lint
npm run typecheck
npm test
```

Las pruebas replican la estructura de `src/` dentro de `tests/`. `npm test` ejecuta las pruebas de dominio y las pruebas de integración de los repositorios con SQLite en memoria. `npm run typecheck` verifica también el contrato de tipos de `Settings`.

GitHub Actions ejecuta las mismas verificaciones en cada `push` y al abrir o actualizar un pull request.

## Procedimiento:

1- Ordenar archivos iniciales
2- Entidades y reglas
3- Tests de dominio
4- Contratos de dominio
5- Implementación de Contratos de dominio
6- Casos de uso
7- UI de productos y Garantías
