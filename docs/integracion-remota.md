# Sustitución de MobileLab por un backend remoto

La app recibe un `HomeCareRepository`; por eso la presentación y las reglas no dependen de HTTP ni de MobileLab.

1. Implementa `HomeCareRepository` en `src/features/homecare/data/remoteRepository.ts`.
2. Conserva los DTO separados del dominio y valida toda respuesta antes de convertirla.
3. Define una URL HTTPS por ambiente y entrega tokens mediante un almacén seguro nativo. No uses variables `EXPO_PUBLIC_*` para secretos.
4. Añade autenticación, autorización por propietario, paginación, control de concurrencia, cifrado, retención, copias de seguridad y observabilidad.
5. Inyecta el repositorio remoto en `App.tsx`; conserva `MobileLabHomeCareRepository` para desarrollo y CI determinista.
6. Amplía las pruebas del contrato con respuestas 401/403, expiración de sesión, conflictos y reintentos idempotentes.

MobileLab no está conectado a ningún servicio cloud: es un sandbox local con SQLite y necesita su proceso en ejecución.

