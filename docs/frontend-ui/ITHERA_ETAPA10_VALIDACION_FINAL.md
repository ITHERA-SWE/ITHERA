# ITHERA — Etapa 10: validación final

Fecha: 26 de noviembre de 2026. Implementación completada sobre la Etapa 9 verificada. No hubo commits, push, merge, PR, cambios de entorno o despliegues.

## Cambios completados

- Código del viaje en un campo compacto de una línea, valor íntegro, copia exacta y aviso ante portapapeles denegado. Espacios entre código, enlace y QR.
- Revisión del constructor existente de invitaciones: `FRONTEND_URL`, code y token. Sin reescritura de dominios ni cambios al correo. Se documenta la configuración externa necesaria.
- Mapa editorial con cabecera, días y teclado, lista/detalle, rutas de referencia de Google, carga local, desconexión y recuperación. Datos y coordenadas reales recibidos; sin puntos de sustitución.
- Finanzas, cartera y formularios conservan lógica y contratos; ajustes visuales acotados y carga compartida. Se comprueban importes, solo lectura y ausencia de nuevas mutaciones al consultar.
- `EditorialLoading` compartido con contexto de viaje opcional. Solo muestra fechas, participantes y presupuesto cuando existen. Se conservan skeletons y cargas locales; sin esperas artificiales.
- Pulido CSS de chats sin modificar mensajería. Regresión de salas, envío único y contadores.
- Correcciones de navegación para viajes sin días, del snapshot de carga para evitar mezclar viajes y de la respuesta tardía de creación después de abandonar el formulario.

## Resultados

| Comprobación | Resultado |
|---|---|
| Lint frontend | Correcto |
| TypeScript de la aplicación | Correcto; build comprueba además las referencias del proyecto |
| Build frontend | Correcto; permanece advertencia de chunk superior a 500 kB |
| Unitarias | **111/111**, incluidas 6 nuevas: invariancia de Finanzas y constructor de invitaciones |
| Regresión DOM Etapas 3–9 (incluye accesos de Etapa 2) | **214/214**: 24 + 27 + 33 + 35 + 35 + 41 + 15 + 4 |
| Pruebas DOM nuevas Etapa 10 | **19/19**: aplicación 14 y estados de carga 5 |
| Aplicador | **22 comprobaciones correctas**: base, hashes, conflictos, documentación posterior, ramas, rutas, .env, rollback y doble aplicación |
| Backend | Ningún archivo modificado; no se volvió a ejecutar su suite |
| Navegador real | No disponible: falta el ejecutable de Chromium/Playwright. No se afirma inspección visual ni se entregan capturas simuladas |

Las pruebas DOM ejecutan React compilado con jsdom, API HTTP local, Socket.IO local o callbacks controlados, y sesión/Google simulados. Las unitarias ejecutan el constructor original de enlaces bajo variables temporales del proceso de prueba, sin editar archivos de entorno. No se validaron correos, Supabase, Google, Duffel, LiteAPI, Resend ni producción reales.

Se ajustó una expectativa de Etapa 8: el código ahora está en `input.value`, no en textContent. Las aserciones de valor y permisos se mantienen. El resto de las suites anteriores conserva sus flujos. Algunas pruebas de error anteriores producen trazas esperadas; no se presentan como fallos externos verificados.

Detalles y resultados por caso: `docs/frontend-ui/VALIDACION_ETAPA10.json`. Se incluye kit DOM opcional reproducible en `docs/frontend-ui/pruebas-etapa10/`; usa dependencias temporales de prueba y no altera los manifiestos de npm.

## Límites y dependencias externas

1. **Render:** verificar `FRONTEND_URL=https://ithera-theta.vercel.app` sin barra final, espacios ni `/join-group`. El backend añade ruta y parámetros. En local puede utilizarse `http://localhost:5173`. Si los enlaces del servidor llevan localhost en producción, corregir esa variable externamente y verificar de nuevo enlace/QR; no hay un parche en el frontend que lo oculte.
2. **Resend:** verificación del nuevo dominio a cargo del equipo. No se cambian `MAIL_FROM`, `RESEND_API_KEY`, plantillas ni envío.
3. **Google:** el evento load del iframe no prueba que Google haya calculado o mostrado correctamente una ruta. La acción «No puedo ver el mapa» permite reintentar sin perder las actividades. Comprobar con credenciales reales.
4. **Responsive y accesibilidad:** estilos y pruebas DOM no verifican píxeles, overflow real, foco modal nativo, teclado móvil o contraste renderizado. Requieren revisión manual.
5. **Finanzas:** no se detectó ni se corrigió un error de cálculo. Los problemas funcionales que aparezcan con datos privados deberán revisarse con Equipo 2; no se certifican todas sus operaciones por estas pruebas de presentación.
6. **Latencia:** se conserva la lógica de consulta y timeout existente. Render inactivo puede provocar un timeout recuperable; esperar a su activación y reintentar. No se añadieron pausas ni reintentos de mutaciones.

## Checklist de aceptación

- [ ] Aplicar solo desde una rama de trabajo con Etapa 9 completa, Git limpio y `--check` correcto.
- [ ] Verificar código y copia exacta, enlace y QR desde producción en otro dispositivo; conservar tokens tras login.
- [ ] Revisar 390/768/1440 px: Personas, diálogos, mapa/días, Finanzas/cartera, cargas, chats y notificaciones.
- [ ] Probar mapa con ubicaciones válidas, día vacío, dirección sin coordenadas, Google no disponible y reconexión.
- [ ] Abrir un viaje sin actividades; Finanzas y Archivos deben seguir accesibles.
- [ ] Verificar con dos cuentas votos, comentarios, chat general/subgrupo, permisos y asociaciones de documentos.
- [ ] Confirmar con Equipo 2 importes, reparto y pagos utilizando datos de prueba autorizados.
- [ ] Revisar CI y desplegar mediante el PR autorizado hacia develop, manteniendo las protecciones actuales.

## Base exacta

Commit original: `7abfe0156cd947b4a940b82b764afbca2ae21f72`, más estado completo de Etapas 2–9. Overlay inmediato: `ITHERA_Editorial_Estabilizacion_Etapa9.zip`, SHA256 `d00c44d7457635ce165550199a8689bc36afa1eb7908495f4a21b940dc6471cc`. El manifiesto Etapa 9 y sus resultados/dependencias se comprobaron antes de editar; el aplicador Etapa 10 verifica esa continuidad por hashes. No se parte de un develop anterior.
