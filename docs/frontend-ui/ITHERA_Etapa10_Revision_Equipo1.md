# ITHERA — Etapa 10: revisión focalizada del Equipo 1

Fecha: 26 de noviembre de 2026. Base: Etapa 9 completa. Revisión del código afectado y regresión automatizada con fixtures; no certifica la operación de producción.

| Funcionalidad | Resultado y evidencia |
|---|---|
| Viajes y contexto | Se mantienen creación, historial, filtros, orden y accesos. Las regresiones comprueban prioridad del ID de URL y descarte de respuestas de otro viaje. El snapshot de carga ahora combina solamente datos del mismo viaje solicitado. |
| Personas e invitaciones | Código compacto, seleccionable y copiable sin normalizar. Enlace y QR conservan exactamente la respuesta del servidor. Pruebas de rol, cupo, solicitud privada, invitación personal y retorno desde login. |
| Itinerario, mapa y subgrupos | Mapa extraído a componente editorial con días y teclado; actividades sin coordenadas siguen consultables y no producen marcadores. Se conservan el embed y rutas de Google, horarios y métricas recibidas. El detalle vuelve al día correspondiente con el mismo groupId. Subgrupos conserva programación y salas existentes. |
| Explorar vuelos/hoteles/lugares | Se conservan Duffel, LiteAPI, Google y el flujo de propuestas. Regresión comprueba payloads, errores, opciones guardadas, prebook y distinción de simulación; no se consulta disponibilidad real. |
| Comparación y decisiones | Se mantienen categorías, estados, permisos, propuestas, votos y comentarios. Las consultas continúan separadas de resultados no guardados. |
| Chats y notificaciones | Ajustes CSS acotados. Sin cambios de eventos, rooms, historial, autorizaciones, bloqueo de envío o contadores. Se prueban envío único, eco, aislamiento de subgrupo, errores y reintento. |
| Archivos y asociaciones | Sin cambios de lógica: continúan guardas de envío, deduplicación por ID, carga, eliminación autorizada y asociaciones. Regresión de resultado parcial para no repetir creación. |
| Finanzas del Equipo 2 | Cambian clases, estilos e indicador de carga. Comparación AST de los tres componentes mantiene cálculos, hooks y callbacks originales, excluyendo imports, className y rama visual de carga. Pruebas DOM de importes y solo lectura. |

## Correcciones pequeñas de integración

1. La regla de vacío del dashboard podía interceptar mapa, finanzas y archivos cuando el viaje no tenía días. Se permite que esos módulos representen sus propios estados; no se crean actividades ni se cambian presupuestos.
2. El snapshot visual de carga mezclaba datos de viajes diferentes. Ahora filtra por el ID solicitado antes de combinar campos. No se cambia la resolución de contexto ni las consultas.
3. El código heredaba 36 px, espaciado de título y división de texto en un contenedor estrecho. Un campo de una línea conserva todos los caracteres y ofrece copia exacta y error recuperable.
4. El mapa anterior conservaba una composición de columnas rígida. La vista nueva comparte tipografía y patrón de días, permite consultar también direcciones sin coordenadas y conserva el servicio original. Se retiran coordenadas de sustitución codificadas; solo se usan puntos válidos recibidos.

5. La regresión reprodujo que salir de Crear viaje antes de la respuesta podía sustituir el contexto activo durante una transición diferida. Se comprueba también la ruta del navegador antes de guardar el nuevo contexto; las invitaciones ya autorizadas se completan con el ID creado. No cambia el alta ni su contrato.

## Dependencias compartidas con Equipo 2

La cabecera utiliza el resumen de presupuesto existente. Actividades y archivos mantienen vínculos con gastos mediante context-links; el checkout permanece simulado y conserva sus contratos. Finanzas conserva reparto, saldos, liquidaciones, validaciones y persistencia. No se modifica base de datos ni se introduce funcionalidad financiera.

## Configuración externa y pendientes

- El constructor de invitaciones ya utiliza `FRONTEND_URL`; con la configuración de producción correcta genera `/join-group` en el dominio previsto. No se añade sustitución de dominios en el cliente, pues desalinearía QR, correo y enlaces personales. No se consultó la configuración privada de Render: debe verificarse externamente.
- El dominio remitente nuevo y DKIM/SPF/MX serán gestionados por el equipo en Resend. No se investigó ni modificó el sistema de correo, sus plantillas, claves o contratos.
- Comprobar con dos cuentas reales permisos, invitaciones y entrega de eventos, especialmente entre servidores si ambos equipos comparten Supabase. Este trabajo conserva la arquitectura Socket.IO existente; no incorpora un bus de eventos entre servidores.
- Google y el iframe pueden mostrar un error interno aun después de un evento load. Se ofrece recuperación explícita y direcciones; se requiere comprobar credenciales/cuotas y rutas reales fuera del entorno de mocks.
- Comprobar visualmente 390/768/1440 px, modalidades nativas, contraste, tooltips, chats y Finanzas. El binario de navegador no está disponible en este entorno.
- Si un problema de cálculo financiero aparece al probar datos reales, debe revisarlo el Equipo 2; no se modificará unilateralmente desde esta adaptación visual.
