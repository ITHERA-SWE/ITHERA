# ITHERA — Guía de integración de la Etapa 10

## Implementación

Actualización incremental de Editorial Travel Atlas: código de invitación compacto y copiable; revisión de URLs; mapa del itinerario editorial; adaptación visual de Finanzas/cartera/formularios; carga compartida contextual; pulido CSS de chats y tres correcciones pequeñas de navegación/contexto.

La lógica financiera, autenticación/OAuth, servicios, API, Socket.IO, roles, propuestas y checkout simulado se conservan. **No se cambian backend, dependencias de producción, lockfiles, .env, claves, correo ni infraestructura.** No hay migraciones.

La revisión funcional está en `ITHERA_Etapa10_Revision_Equipo1.md`; resultados y límites en `ITHERA_ETAPA10_VALIDACION_FINAL.md` y `VALIDACION_ETAPA10.json` dentro de `docs/frontend-ui/`.

## Base y compatibilidad

- Commit original: `7abfe0156cd947b4a940b82b764afbca2ae21f72` **más las Etapas 2–9 completas**.
- Overlay inmediato: `ITHERA_Editorial_Estabilizacion_Etapa9.zip`.
- SHA256 Etapa 9: `d00c44d7457635ce165550199a8689bc36afa1eb7908495f4a21b940dc6471cc`.
- No hay un único commit remoto nuevo para la base acumulada en el entorno de entrega. El manifiesto Etapa 10 registra hashes originales/finales y dependencias, incluido el manifiesto Etapa 9; la comprobación no se limita al nombre de rama.
- El ZIP contiene archivos completos nuevos/modificados, **no un repositorio independiente**. Requiere Etapa 9 aplicada. README/CONTRIBUTING y documentos de Etapa 9 no se sobrescriben; una modificación posterior incompatible se detecta y detiene la aplicación.

## Configuración externa: enlaces y correo

El backend ya construye los enlaces y el QR a partir de la misma configuración. En Render revisa externamente:

```text
FRONTEND_URL=https://ithera-theta.vercel.app
```

Sin barra final ni ruta. El backend añade `/join-group`, code y token cuando corresponde. Reinicia o vuelve a desplegar el servicio por tu procedimiento habitual si cambias esa variable. Verifica la respuesta de `/groups/{id}/invite` y el QR desde tu sesión autorizada; comprueba el enlace en otro dispositivo y el retorno tras login. No publiques tokens ni respuestas privadas.

En el backend local puedes mantener `http://localhost:5173`. Si tu frontend local utiliza el backend de Render, los enlaces se generan con la configuración de Render; no se reescriben silenciosamente por el origen del navegador.

No se consultó tu configuración privada de Render y no se afirma que la variable ya sea correcta. Si el servidor sigue devolviendo localhost, la corrección corresponde a esa variable. La verificación del nuevo dominio remitente se realiza externamente en Resend; conserva claves, MAIL_FROM, plantillas y flujos de correo. Esta etapa no investiga ni reconstruye ese servicio.

## Integración desde macOS

### 1. Estado y rama

```bash
cd "/Users/yaelsangrador/Desktop/Sangrador/Ingenieria de Software/ITHERA-SWE"
git status --short
git branch --show-current
git log -1 --oneline
```

La Etapa 9 debe estar completa y guardada en Git. El aplicador rechaza cambios locales y archivos sin seguimiento. Revisa y guarda tu trabajo de forma deliberada; no uses reset/clean ni descartes cambios para superar la comprobación.

**Si Etapa 9 ya está fusionada en develop:**

```bash
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch -c feat/editorial-integracion-final
```

**Si Etapa 9 sigue en su rama local:**

```bash
git switch feat/editorial-estabilizacion
git status --short
git switch -c feat/editorial-integracion-final
```

Elige una sola alternativa y sustituye la rama de Etapa 9 si en tu equipo tiene otro nombre. Si la rama de Etapa 10 ya existe, revísala y usa `git switch feat/editorial-integracion-final`; no la recrees. No apliques sobre main/develop ni sobre develop antiguo.

### 2. Verificar y aplicar

Descarga el ZIP a Descargas. Extrae únicamente el aplicador fuera del repo y compara el SHA256 de la entrega antes de ejecutarlo:

```bash
ITHERA_ETAPA10_ZIP="$HOME/Downloads/ITHERA_Editorial_Integracion_Final_Etapa10.zip"
ITHERA_ETAPA10_APLICADOR="$(mktemp -t ithera-etapa10-aplicador)"
python3 --version
shasum -a 256 "$ITHERA_ETAPA10_ZIP"
unzip -p "$ITHERA_ETAPA10_ZIP" docs/frontend-ui/aplicar_etapa10.py > "$ITHERA_ETAPA10_APLICADOR"
python3 "$ITHERA_ETAPA10_APLICADOR" "$ITHERA_ETAPA10_ZIP" --check
```

Python 3.10 o posterior. Si un archivo difiere, detente y revisa la versión indicada; conserva el cambio posterior y prepara una integración manual revisada. No desactives hashes ni fuerces el script. Tras comprobación correcta:

```bash
python3 "$ITHERA_ETAPA10_APLICADOR" "$ITHERA_ETAPA10_ZIP" --apply
git status --short
git diff --stat
git diff --check
git diff -- frontend/src frontend/tests
```

Revisa también archivos nuevos con tu editor: `git diff` no muestra su contenido hasta agregarlos. El script valida todos los archivos antes de escribir, protege archivos incompatibles, .env y rutas externas, rechaza ramas protegidas y segunda aplicación, y restaura archivos si una escritura falla. No modifica referencias Git ni llama a APIs.

### 3. Dependencias, pruebas y build

No hay cambios de dependencias. Puedes omitir `npm ci` si ya coinciden con los lockfiles. Para reproducir la instalación:

```bash
node --version
npm --version
npm --prefix frontend ci
npm --prefix backend ci
npm --prefix frontend run lint
(cd frontend && npx tsc --noEmit -p tsconfig.app.json)
npm --prefix frontend run build
node --test frontend/tests/*.test.mjs
git diff --check
```

Entorno de entrega: Node 24.22.3, npm 11.19.1, TS 5.9.3, Vite 8.3.8. Usa una versión compatible con tu CI/lockfiles. La advertencia de chunk >500 kB permanece; no se oculta ni se cambia su límite.

Se aprobaron 111 unitarias, incluidas 6 nuevas, 214 regresiones DOM de Etapas 3–9 y 19 casos DOM nuevos. Las tres pruebas AST de Finanzas comparan la lógica original excluyendo imports, className y la rama visual de carga: no deben actualizarse sus hashes para encubrir un cambio financiero; cualquier modificación futura debe revisarse con Equipo 2.

Backend sin modificaciones; comprobación adicional opcional con su configuración de pruebas existente:

```bash
npm --prefix backend run lint
npm --prefix backend run build
npm --prefix backend test -- --runInBand
```

### 4. Kit DOM nuevo reproducible (opcional)

Contiene los 14 casos nuevos de aplicación y 5 de carga. API/Socket.IO locales y sesión/Google controlados; no utiliza tu Supabase ni crea operaciones reales. Requiere dependencias frontend/backend instaladas, puerto 3009 libre y Node compatible. Se ejecuta fuera del repo para no dejar bundles ni informes temporales como cambios:

```bash
ITHERA_ETAPA10_TEST_DIR="$(mktemp -d -t ithera-etapa10-pruebas)"
cp docs/frontend-ui/pruebas-etapa10/* "$ITHERA_ETAPA10_TEST_DIR/"
npm install --prefix "$ITHERA_ETAPA10_TEST_DIR/deps" --no-save --no-package-lock jsdom@31.0.1 fake-indexeddb@6.2.8
export ITHERA_REPO_ROOT="$PWD"
export ITHERA_TEST_MODULES="$ITHERA_ETAPA10_TEST_DIR/deps/node_modules"
node "$ITHERA_ETAPA10_TEST_DIR/build-dom.mjs"
node "$ITHERA_ETAPA10_TEST_DIR/test-dom.cjs"
node "$ITHERA_ETAPA10_TEST_DIR/build-components.mjs"
node "$ITHERA_ETAPA10_TEST_DIR/test-components.cjs"
```

Cada script termina su proceso y su servidor. Los JSON quedan en ese directorio temporal. Las herramientas temporales de todas las suites anteriores no se redistribuyen; sus resultados sí están incluidos. El kit de Etapa 9 permanece sin sobrescribirse.

### 5. Ejecución local

Terminal 1, desde la raíz:

```bash
npm --prefix backend run dev
```

Terminal 2, desde la raíz:

```bash
npm --prefix frontend run dev
```

Abre `http://localhost:5173`. Utiliza los .env existentes. Si Render tarda en activarse, espera y reintenta la consulta; no repitas automáticamente una mutación.

### 6. Commit, push y PR (para ejecutar tú)

Después de revisar diff, archivos nuevos y pruebas:

```bash
git add -- frontend/src frontend/tests docs/frontend-ui
git diff --cached --stat
git diff --cached --check
git diff --cached --name-only
git commit -m "feat: integrar ajustes editoriales finales de ITHERA"
git push -u origin feat/editorial-integracion-final
gh pr create --base develop --head feat/editorial-integracion-final --web
```

Antes del commit comprueba que solo estén los archivos de esta entrega. Si no usas GitHub CLI, abre el PR en la web. Si Etapa 9 sigue sin fusionarse, el PR hacia develop incluirá también sus cambios; puedes revisar primero un PR apilado con base en `feat/editorial-estabilizacion` y cambiarla después a develop, revisando de nuevo diff y CI. Mantén aprobaciones/protecciones actuales; el asistente no ejecutó esas operaciones.

## Verificación de despliegue y aceptación

- [ ] Revisar CI y aprobar/fusionar el PR por el flujo existente hacia develop. No cambiar estrategia de Vercel/Render.
- [ ] Verificar el commit desplegado en el frontend actual y la configuración externa FRONTEND_URL; esta etapa no requiere un backend nuevo por código.
- [ ] Copiar código y enlace exactos; abrir QR e invitación personal desde otro dispositivo y completar retorno tras login. No confundir la prueba de enlace con la entrega externa de correo.
- [ ] Revisar 390/768/1440 px: Personas, código, QR, modales, mapa, Finanzas/cartera, estados de carga y chats; foco visible y ausencia de overflow horizontal.
- [ ] Cambiar días en mapa con ratón/teclado; consultar actividades sin coordenadas, rutas y métricas reales; probar Google no visible, reintento y modo offline.
- [ ] Abrir un viaje sin actividades; comprobar acceso a Finanzas/Archivos y el vacío específico del mapa.
- [ ] Con dos cuentas, verificar permisos, búsquedas/propuestas, votos/comentarios, salas de chat, documentos y asociaciones. No efectuar reservas reales: el checkout existente sigue simulado.
- [ ] Confirmar con Equipo 2 que presupuesto, reparto, saldos y liquidaciones conservan sus valores y contratos.

Navegador real no disponible en el entorno de entrega por falta de ejecutable; no se entregan capturas ni se afirma inspección visual. No se probaron credenciales, correos ni proveedores de producción. El iframe load no valida el contenido interno de Google. El informe de validación especifica el resto de límites.

## Archivos completos incluidos

- `docs/frontend-ui/ITHERA_ETAPA10_VALIDACION_FINAL.md`
- `docs/frontend-ui/ITHERA_Etapa10_Guia_Integracion.md`
- `docs/frontend-ui/ITHERA_Etapa10_Revision_Equipo1.md`
- `docs/frontend-ui/MANIFEST_ETAPA10.json`
- `docs/frontend-ui/VALIDACION_ETAPA10.json`
- `docs/frontend-ui/aplicar_etapa10.py`
- `docs/frontend-ui/pruebas-etapa10/build-components.mjs`
- `docs/frontend-ui/pruebas-etapa10/build-dom.mjs`
- `docs/frontend-ui/pruebas-etapa10/mock-api.cjs`
- `docs/frontend-ui/pruebas-etapa10/supabase-stub.ts`
- `docs/frontend-ui/pruebas-etapa10/test-components.cjs`
- `docs/frontend-ui/pruebas-etapa10/test-dom.cjs`
- `frontend/src/components/account/InvitationCode.tsx`
- `frontend/src/components/account/accounts-editorial.css`
- `frontend/src/components/budget/BudgetDashboard.tsx`
- `frontend/src/components/budget/MyWalletView.tsx`
- `frontend/src/components/budget/RegisterExpenseModal.tsx`
- `frontend/src/components/budget/finance-editorial.css`
- `frontend/src/components/collaboration/CollaborationView.tsx`
- `frontend/src/components/itinerary/DayMap.tsx`
- `frontend/src/components/itinerary/ItineraryMap.tsx`
- `frontend/src/components/itinerary/ItineraryPlanner.tsx`
- `frontend/src/components/itinerary/itinerary-map.css`
- `frontend/src/components/trip/TripOverview.tsx`
- `frontend/src/components/ui/EditorialLoading.tsx`
- `frontend/src/components/ui/editorial-system.css`
- `frontend/src/pages/CreateGroup/CreateGroupPage.tsx`
- `frontend/src/pages/GroupPanel/GroupPanelPage.tsx`
- `frontend/src/pages/GroupSettings/GroupSettingsPage.tsx`
- `frontend/src/pages/Itinerary/DashboardPage.tsx`
- `frontend/src/pages/MyTrips/MyTripsPage.tsx`
- `frontend/tests/editorial-integration.test.mjs`
