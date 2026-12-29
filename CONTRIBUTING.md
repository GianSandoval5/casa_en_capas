# Contribuir

Gracias por mejorar Casa en Capas. Abre primero un issue con el problema o cambio propuesto. Crea una rama pequeña, no incluyas datos reales y acompaña cada regla nueva con pruebas.

## Entorno

```bash
npm ci --ignore-scripts
npx prettier --check App.tsx index.ts src test tool
npm run typecheck
npx eslint --config tool/eslint.config.mjs App.tsx src test tool/integration.ts
npx expo install --check
npm audit --omit=dev --audit-level=high
npx jest --ci --coverage --runInBand
npx expo export --platform android
python3 scripts/run_mobilelab_checks.py .
```

Los pull requests deben explicar el flujo afectado, las verificaciones ejecutadas y cualquier límite. Nunca subas bases SQLite, `.state.json`, claves, credenciales, direcciones ni inventarios reales.

Al participar aceptas el [Código de conducta](CODE_OF_CONDUCT.md). Contacto profesional: https://www.linkedin.com/in/giansandoval/
