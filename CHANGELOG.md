# Changelog

Todos los cambios relevantes se documentarán aquí siguiendo Keep a Changelog y versionado semántico.

## Sin publicar · 2026-12-16

- Protegimos las revisiones cerradas, retiramos urgencias resueltas del resumen y mostramos errores sin borrar formularios.
- Ampliamos las pruebas de componentes, validación de DTO, cancelación HTTP y persistencia de actualizaciones.
- Añadimos ESLint y verificación por SHA-256 del ejecutable de MobileLab.

## Implementación inicial · 2026-12-14

### Añadido

- Seis vistas accesibles para panel, zonas, registro, capas, acciones y resumen.
- Flujo de zona observada, planificada y resuelta con validaciones de dominio.
- Adaptador inyectable para dos recursos de MobileLab Data API.
- Semillas sintéticas y verificación CRUD con persistencia SQLite tras reinicio.
- Pruebas unitarias, de estado, HTTP simulado y componente crítico.
- CI para formato, tipos, compatibilidad Expo, cobertura, bundle Android e integración MobileLab.
