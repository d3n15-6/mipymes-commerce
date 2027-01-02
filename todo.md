# Project TODO

- [x] Página de inicio con banner hero, categorías destacadas, productos/negocios en oferta y sección de MiPyMEs destacadas.
- [x] Catálogo de productos y negocios con búsqueda, filtros por categoría, precio y ubicación, y vistas en grilla y lista.
- [x] Ficha de producto/negocio con galería de imágenes, descripción, datos del vendedor, ubicación y botón de contacto.
- [x] Registro e inicio de sesión diferenciado para compradores y vendedores/MiPyMEs.
- [x] Panel de vendedor/MiPyME para publicar, editar y gestionar productos o anuncios propios.
- [x] Carrito de compras con flujo de checkout básico.
- [x] Directorio de tiendas/negocios MiPyME con perfil de empresa, logo y listado de productos.
- [x] Sistema de valoraciones y reseñas de productos y vendedores.
- [x] Wishlist / lista de favoritos para compradores.
- [x] Diseño responsivo mobile-first con navegación superior, megamenú de categorías y footer con enlaces e información relevante.
- [x] Integración de pasarelas de pago (PagoPar) para completar flujo de compra.
- [x] Crear página de configuración de pagos para vendedores.
- [x] Crear página de checkout con validación de datos.
- [x] Implementar procedimientos tRPC para órdenes y pagos.
- [x] Implementar historial de órdenes para compradores.
- [x] Registrar la ruta `/login` y completar la página de inicio de sesión con Manus OAuth.
- [x] Actualizar la navegación para dirigir el acceso a `/login` sin iniciar OAuth durante el render.
- [x] Ejecutar TypeScript, build y pruebas Vitest; verificar la navegación principal en el navegador.
- [x] Verificar en navegador los enlaces y estados principales del Navbar: inicio, catálogo, directorio y registro.
- [x] Añadir el enlace visible `Catálogo` al Navbar para que la navegación principal sea explícita.
- [x] Verificar mediante clicks reales del Navbar el logo/inicio, Catálogo, Directorio, Iniciar sesión y Vender.
- [x] Guardar checkpoint y sincronizar los cambios de esta fase con GitHub.

## Fase 13: Panel de Análisis para Vendedores

- [x] Crear consultas agregadas de ventas protegidas por vendedor.
- [x] Exponer estadísticas, tendencias, estados y productos destacados mediante tRPC.
- [x] Integrar una vista analítica responsive en el panel del vendedor.
- [x] Añadir pruebas unitarias para el contrato de analytics y ejecutar typecheck, tests y build.
- [x] Persistir `orderItems` durante el checkout y corregir conteos e ingresos de analytics.
- [x] Verificar mediante interacción real la pestaña `Análisis` y su acceso protegido.
- [x] Actualizar AVANCE.md, guardar checkpoint y sincronizar la fase con GitHub.

## Fase 14: Página interna de tienda desde el Directorio

- [x] Registrar la ruta `/seller/:id` y conectar `Ver Tienda` con la página interna.
- [x] Exponer el perfil público de la tienda y sus productos activos mediante tRPC.
- [x] Mostrar información de contacto, estado de tienda y catálogo enlazado a `/product/:id`.
- [x] Cubrir validación del identificador y contrato público con pruebas automatizadas.
- [x] Verificar la navegación en navegador, ejecutar typecheck/tests/build, actualizar AVANCE.md y commitear en GitHub.

## Fase 15: Directorio real, filtros por tienda y seguimiento

- [x] Reemplazar el listado mock del Directorio por tiendas reales desde tRPC.
- [x] Añadir búsqueda, categoría y ordenamiento dentro de cada tienda.
- [x] Crear persistencia de tiendas seguidas/favoritas para compradores.
- [x] Integrar controles de seguir/dejar de seguir con estados de carga y autenticación.
- [x] Ampliar pruebas, verificar navegador, ejecutar typecheck/tests/build y sincronizar con GitHub.

## Fase 16: Dashboard administrativo de MiPyMEs Market

- [x] Añadir métricas globales y por tienda: ventas, carritos abandonados, productos vendidos y tiendas destacadas.
- [x] Añadir rankings de rating, compras y visitas, además de dispositivos y género con telemetría explícita.
- [x] Crear acceso protegido para administradores y vista responsive con gráfico Recharts y tablas administrativas.
- [x] Añadir listado de usuarios/tiendas, controles de bloqueo y auditoría con actor, motivo, objetivo y fecha.
- [x] Ejecutar migración, pruebas, typecheck/build, verificación del navegador, actualizar documentación y sincronizar GitHub.

## Fase 17: Permisos administrativos diferenciados

- [x] Añadir niveles persistentes `superadmin`, `moderator` y `analyst`.
- [x] Proteger procedimientos tRPC con permisos por nivel.
- [x] Mantener dashboard, métricas y auditoría en modo lectura para analistas.
- [x] Permitir moderación solo a moderadores y superadministradores.
- [x] Permitir gestión de niveles solo al superadministrador.
- [x] Añadir interfaz de gestión, migración, pruebas, typecheck y build.

## Mejoras futuras del dashboard y permisos

- [x] Añadir filtros por período de 7, 30 y 90 días; exportar resumen a CSV y vista imprimible para PDF.
- [x] Crear alertas automáticas por rating bajo, tienda bloqueada y ausencia de productos activos.
- [x] Añadir permisos personalizados por módulo con capacidades de ver, gestionar y exportar.
- [x] Incorporar confirmación modal antes de cambiar niveles administrativos.
- [x] Incorporar permisos administrativos por tienda con capacidades de ver y gestionar.
- [x] Añadir migración no destructiva `0008_complete_arachne.sql`, pruebas administrativas y verificación del Preview.

## Fase futura: Gestión de casos para superadministración

- [ ] Definir el flujo de atención de reclamos y denuncias, con estados, prioridades, responsables y criterios de escalamiento.
- [ ] Diseñar equipos/departamentos y permisos específicos por función antes de ampliar los roles administrativos actuales.
- [ ] Diseñar las entidades para casos, asignaciones, notas/evidencias y su historial de auditoría, minimizando los datos sensibles almacenados.
- [ ] Implementar una bandeja administrativa protegida para recibir, asignar, revisar y cerrar casos; las alertas de fraude o cumplimiento deben requerir revisión humana y no determinar culpabilidad automáticamente.
- [ ] Revisar con asesoría legal y de cumplimiento el tratamiento, acceso y retención de información sobre denuncias sensibles antes de habilitar esos flujos.

## Próxima fase sugerida

## Corrección y verificación del catálogo del vendedor (2026-12-27)

- [x] Verificar y conservar la corrección histórica `1b3ab89` para guardar `categoryId` al editar productos.
- [x] Confirmar persistencia de categoría y protección contra categorías de otra tienda.
- [x] Confirmar eliminación lógica mediante `isActive = 0`, conservación del registro y ocultamiento del catálogo público.
- [x] Confirmar desactivación/reactivación desde el panel mediante `products.update`.
- [x] Añadir mensajes visibles de éxito y error para evitar que fallos del servidor parezcan cambios no guardados.
- [x] Añadir pruebas automatizadas del flujo completo de catálogo; no requiere migración.

- [ ] Aplicar la misma matriz granular a cada procedimiento operativo de moderación y gestión de catálogo.
- [ ] Diseñar la integración real de PagoPar con credenciales por vendedor y webhook de confirmación.
- [ ] Añadir notificaciones persistentes cuando una alerta de cumplimiento cambie de estado.

## Fase futura: Agente IA omnicanal por tienda con n8n

- [ ] Definir el modelo multi-tenant: cada vendedor activa/desactiva su agente y conecta su propio canal y credenciales sin exponer secretos a otras tiendas.
- [ ] Integrar MiPyMEs Market con n8n mediante webhooks/API para sincronizar catálogo, stock, precios, horarios, pedidos y preguntas frecuentes de cada tienda.
- [ ] Crear un agente conversacional con herramientas limitadas al `sellerId` correcto, memoria por cliente/tienda y respuestas basadas en datos reales del marketplace.
- [ ] Añadir atención por chat web y, como segunda vía, WhatsApp u otro canal definido por el vendedor.
- [ ] Implementar voz entrante con proveedor de telefonía y audio bidireccional en tiempo real; evaluar Twilio Media Streams/Conversation Relay u otra alternativa compatible con Paraguay.
- [ ] Detectar automáticamente español, portugués, inglés y otros idiomas prioritarios; responder en el idioma del cliente y permitir cambio de idioma durante la conversación.
- [ ] Diseñar reglas de seguridad: el agente no inventa stock, precios, tiempos de entrega, descuentos ni estados de pago; debe consultar herramientas antes de confirmar.
- [ ] Definir umbrales de confianza y rutas de escalamiento: desconocimiento, reclamo, negociación, pago, datos sensibles o solicitud explícita del cliente pasan a una persona.
- [ ] Enviar al vendedor una notificación con resumen, idioma, intención, productos involucrados, datos de contacto y conversación relevante; permitir que retome el chat o la llamada.
- [ ] Permitir que el vendedor cierre el caso y devuelva el control al agente con contexto actualizado.
- [ ] Persistir consentimiento, transcripción, resumen, auditoría y política de retención; informar al cliente cuando habla con IA y cumplir privacidad/telemarketing.
- [ ] Añadir límites de costo, horarios de atención, fallback fuera de horario, métricas de ventas recuperadas y pruebas de calidad multilingüe.
- [ ] Probar con escenarios de catálogo, pedido, stock, devolución, reclamo y transferencia humana antes de habilitarlo para vendedores reales.

## Fase futura: Integración progresiva del piloto de tienda Apps Script

El piloto recibido (`Codigo.gs` + `Index.html`) se estudiará como referencia funcional. No se copiará Google Sheets como base de datos ni se reemplazarán Manus OAuth, React, tRPC, Drizzle o MySQL. Cada capacidad se trasladará por fases y se validará antes de continuar.

### Estudio y arquitectura

- [x] Leer `Codigo.gs` e `Index.html` completos y documentar sus entidades, roles, estados, validaciones y flujos.
- [x] Identificar la correspondencia entre `Categorias`, `Productos`, `Usuarios`, `Pedidos` y `Configuracion` del piloto y las tablas actuales del marketplace.
- [x] Separar funcionalidades reutilizables de la infraestructura específica de Apps Script, Google Sheets, `google.script.run` y CacheService.
- [ ] Definir qué funciones son globales del marketplace y cuáles pertenecen a la configuración individual de cada vendedor.
- [x] Diseñar contratos tRPC y migración MySQL inicial antes de implementar checkout e inventario.

### Catálogo e inventario del vendedor

- [x] Añadir al esquema del catálogo código/SKU y unidad de venta, manteniendo pendiente la UI completa de administración.
- [x] Añadir al formulario de nuevo producto una URL pública de imagen y un checkbox para activar o desactivar su publicación.
- [x] Añadir acciones de editar y eliminar del panel; eliminar oculta el producto del catálogo y conserva el registro mediante `isActive = 0`.
- [x] Eliminar datos de demostración del panel vendedor y consultar productos activos/inactivos reales mediante `products.getMine`.
- [x] Conectar creación, edición, reactivación y desactivación lógica a mutaciones tRPC con invalidación de consultas.
- [x] Conectar categorías, perfil, métricas, órdenes y configuración de tienda a MySQL mediante tRPC.
- [x] Mostrar estados de carga, error, vacío y etiqueta `Inactivo` en la administración del catálogo.
- [x] Añadir importación CSV/TSV desde el dashboard del vendedor con mapeo de columnas, separadores, decimales y reporte de errores.
- [x] Permitir actualización por código/SKU o nombre sin sobrescribir campos vacíos por accidente.
- [x] Añadir movimientos de inventario idempotentes y validación atómica de stock durante checkout; quedan pendientes ajustes manuales y reservas separadas.
- [x] Administrar categorías propias por vendedor, manteniendo separadas las categorías globales del marketplace.
- [x] Mostrar categorías globales y propias en el selector/filtro de productos del dashboard del vendedor.
- [x] Añadir icono de edición junto al nombre de cada categoría propia y permitir corregir su nombre y descripción.
- [x] Proteger la edición por `sellerId`, impedir categorías duplicadas y actualizar la lista después de guardar.
- [ ] Comprimir y validar imágenes en el cliente y almacenarlas mediante el sistema de archivos existente, sin guardar base64 grande en MySQL.

### Carrito, checkout y delivery

- [ ] Persistir carrito de forma segura para usuarios autenticados y definir comportamiento para visitantes.
- [x] Implementar configuración por tienda de pedido mínimo, costo de envío, umbral de envío gratis, método de pago, alias y nota del cliente.
- [x] Calcular subtotal, envío y total en el servidor a partir de precios y stock actuales; el navegador ya no envía totales ni precios confiables.
- [ ] Diseñar pedido padre y subórdenes si un carrito contiene productos de varias tiendas.
- [ ] Añadir zonas, horarios y reglas de delivery configurables por vendedor, separadas de la configuración global.
- [ ] Integrar aviso por WhatsApp como acción opcional posterior al pedido, sin convertirlo en la única confirmación del sistema.

### Estados de pedido y repartidores

- [x] Definir una máquina de estados persistente para `Pendiente`, `Confirmado`, `Preparando`, `En camino`, `Entregado`, `Cancelado` y `Reembolsado`.
- [x] Validar transiciones según comprador, vendedor y administrador, con auditoría del actor, nota y fecha.
- [x] Añadir controles de transición al panel de vendedor y etiquetas completas al historial del comprador.
- [x] Exponer consulta protegida del historial de estados por orden.
- [x] Incorporar asignación de repartidor, aceptación de entrega y requisito de repartidor antes de pasar a `En camino`.
- [x] Reponer stock de forma segura al cancelar una orden mediante movimiento idempotente y transacción.
- [ ] Añadir vista de pedidos para vendedores y una vista futura de entregas si el marketplace administra reparto propio.

## Fase 23: Gestión de delivery y repartidores

- [x] Crear entidades de repartidores propios, transportadoras nacionales y asignaciones por orden.
- [x] Registrar repartidores desde el panel del vendedor con contacto, vehículo, disponibilidad y cobertura.
- [x] Registrar transportadoras configurables para envíos a otros departamentos del Paraguay.
- [x] Avisar/asignar una orden solo después de la confirmación del pago o cuando esté en preparación.
- [x] Bloquear el paso a `En camino` si no existe repartidor o transportadora asignada.
- [x] Notificar internamente al repartidor propio cuando recibe una nueva entrega.
- [x] Mostrar asignaciones recientes, transportadora y código de seguimiento en el panel.
- [x] Preparar migración aditiva `drizzle/0011_delivery_management.sql` sin aplicarla automáticamente.
- [x] Crear portal autenticado del repartidor para aceptar, recoger y marcar entregas como entregadas.
- [ ] Futuro: integrar webhooks/API de transportadoras y seguimiento público por código.
- [ ] Añadir reglas de tarifa por departamento, peso, distancia y modalidad de envío.

### Rendimiento, seguridad y operación

- [ ] Implementar paginación, filtros y búsqueda server-side para catálogos y pedidos; no cargar toda la tabla en el navegador.
- [ ] Añadir sincronización incremental o invalidación de caché únicamente cuando exista una necesidad medida; no duplicar CacheService en la base actual sin diseño.
- [x] Aplicar idempotencia a la creación de pedidos mediante clave única y movimientos de inventario por operación; pagos e importaciones quedan pendientes.
- [ ] Añadir rate limiting y protección contra abuso en endpoints sensibles, manteniendo Manus OAuth como autenticación principal.
- [ ] Validar y escapar texto, URLs, imágenes, CSV y campos de configuración para evitar inyección y fórmulas peligrosas.
- [ ] Cifrar secretos de PagoPar y no exponer claves privadas en respuestas tRPC ni formularios reutilizables.
- [ ] Medir consultas, índices y concurrencia antes de introducir Redis u otro sistema de caché.

### Migración gradual de interfaz

- [ ] Reescribir primero la vista de catálogo del piloto como componentes React/TypeScript con Tailwind del marketplace.
- [x] Adaptar el checkout React/TypeScript existente al contrato seguro, configuración pública de tienda y clave de idempotencia.
- [ ] Reescribir la administración genérica del piloto como pantallas específicas del dashboard del vendedor, sin usar HTML generado por strings.
- [ ] Reescribir importación, filtros, estados de pedidos y panel de métricas en componentes TypeScript probables y testeables.
- [ ] Eliminar progresivamente la dependencia conceptual de `google.script.run`, `localStorage` como fuente principal y datos embebidos en HTML.
- [x] Verificar esta fase con `pnpm check`, 17 pruebas Vitest, `pnpm build` y `git diff --check`.

## Fase 21: Login y acceso por rol

- [x] Añadir selección visual entre Cliente y Vendedor en `/login`.
- [x] Mantener Manus OAuth como proveedor de autenticación y evitar un sistema paralelo de contraseñas.
- [x] Sincronizar el rol persistente con el perfil registrado: `buyer` o `seller`.
- [x] Redirigir cada cuenta a su espacio correcto después del callback OAuth.
- [x] Conservar la selección de rol durante el registro y refrescar la sesión al finalizar.
- [x] Sincronizar sesiones antiguas desde el perfil real antes de evaluar el acceso al dashboard.
- [x] Ejecutar typecheck, 19 pruebas Vitest, build y `git diff --check`.

## Fase 22: Notificaciones internas

- [x] Crear y aplicar `drizzle/0010_internal_notifications.sql` para la tabla `notifications`.
- [x] Notificar al vendedor al recibir una orden.
- [x] Notificar a comprador y vendedor en cada cambio de estado de una orden.
- [x] Añadir procedimientos tRPC protegidos para listar, contar y marcar notificaciones como leídas.
- [x] Crear la página `/notifications` y el contador responsive del Navbar.
- [x] Validar con 20 pruebas Vitest, typecheck, build y `git diff --check`.

## Fase 24: Centro de cuenta del comprador

- [x] Crear panel de datos personales en `/profile` para compradores.
- [x] Consultar el perfil comprador real mediante `auth.getBuyerProfile`.
- [x] Permitir editar teléfono, dirección, ciudad, país y género.
- [x] Guardar cambios mediante `auth.updateBuyerProfile` con estados de carga, éxito y error.
- [x] Identificar la sección como `Configuración de datos personales` y añadir acceso directo desde el centro de cuenta.
- [x] Añadir accesos rápidos al historial de compras, notificaciones, favoritos y catálogo.
- [x] Integrar en `/profile` un resumen de las tres compras más recientes con estado, fecha, total y acceso al detalle.
- [x] Mantener `/orders` como historial completo con cancelación de pedidos pendientes y navegación a `/orders/:id`.
- [x] Integrar en `/profile` las tres notificaciones más recientes con contador de no leídas.
- [x] Permitir marcar una notificación o todas como leídas desde el centro de cuenta.
- [x] Conectar reseñas persistentes al centro de cuenta y permitir valorar productos de pedidos entregados.
- [x] Conectar la lista de favoritos persistente a `/wishlist` y mostrar un resumen en `/profile`.
- [x] Permitir quitar favoritos y agregar productos guardados al carrito.
- [x] Precargar en checkout los datos de contacto y entrega del perfil comprador.
- [x] Restringir carrito y checkout a cuentas compradoras, manteniendo cobros contra entrega con efectivo, transferencia y POS.
- [ ] Próxima fase: reemplazar la pantalla pública `/reviews` basada en mock por datos persistentes.
- [ ] Próxima fase: añadir preferencias de notificaciones, seguridad y direcciones guardadas.

## Fase 27: Formas de pago por tienda en checkout

- [x] Mostrar una selección de forma de pago independiente para cada tienda del carrito.
- [x] Preseleccionar la primera opción permitida por tienda y mostrar alias o monto en efectivo solo donde corresponda.
- [x] Enviar `payments: [{ sellerId, method }]` desde el checkout y eliminar la selección global compartida.
- [x] Rechazar en el servidor métodos no permitidos o selecciones faltantes antes de crear cualquier pedido.
- [x] Mantener el monto efectivo asociado únicamente a las tiendas seleccionadas con `efectivo`.
- [x] Agregar pruebas para métodos distintos entre tiendas, método no permitido y selección faltante.
- [x] Validar con `pnpm check`, pruebas focalizadas de pagos y `pnpm build`, sin migraciones ni base de producción.
- [ ] Corregir en una fase separada los tres fallos preexistentes de `pnpm test` relacionados con entorno y fixtures públicos.

## Fase futura: Centro de operaciones de tienda y empleados

El alcance actual se limita a supermercados, quioscos, bijouterie y otras tiendas de productos. La operación gastronómica queda excluida por ahora y podrá diseñarse más adelante en un panel especializado, sin mezclar sus estados ni tareas con este centro de operaciones.

### Fase 1: vista operativa inicial para tiendas

- [x] Crear la ruta protegida `/seller-operations` separada del panel comercial.
- [x] Mostrar pedidos en una cola visual por recepción, confirmados, preparación y despacho.
- [x] Mostrar indicadores de pedidos activos, pagos pendientes, preparación y despacho.
- [x] Permitir buscar por número de pedido, método de pago o dirección.
- [x] Mantener la primera entrega en modo consulta, reutilizando los pedidos y estados existentes sin cambiar la lógica actual.
- [ ] Probar la cola con datos reales o pedidos de prueba antes de incorporar acciones operativas.

### Fase 2: revisión del pedido y validación manual del pago

- [x] Abrir el detalle operativo desde cada tarjeta de la cola.
- [x] Mostrar información básica y productos del pedido para su revisión.
- [x] Reutilizar el componente de cobro existente para registrar efectivo, transferencia o POS.
- [x] Refrescar la cola después de registrar el pago.
- [ ] Probar pagos pendientes, pagos registrados y pedidos cancelados con datos reales o de prueba.

### Fase 3: liberar la preparación únicamente con pago registrado

- [x] Bloquear en el servidor la transición `confirmed → preparing` si el pedido mantiene el pago pendiente.
- [x] Exigir `paymentStatus = paid` antes de liberar el pedido para preparación.
- [x] Cubrir la regla con una prueba unitaria sin modificar el flujo de checkout.
- [ ] Probar la transición con `DATABASE_URL` configurada y un pedido de prueba.

El flujo de negocio conserva al marketplace fuera de la intermediación financiera: el comprador realiza el checkout, la tienda valida manualmente la transferencia o el pago acordado y recién después libera el pedido para preparación y despacho.

- [ ] Crear un centro operativo separado del panel comercial del vendedor.
- [ ] Permitir que una tienda pequeña opere todo el flujo desde el administrador, sin obligar a crear empleados.
- [ ] Incorporar empleados permanentes con cuentas propias, invitación, activación, desactivación y permisos individuales.
- [ ] Incorporar usuarios internos administrados por el vendedor para personal temporal, turnos o pruebas controladas.
- [ ] Diferenciar en la interfaz y auditoría las cuentas personales de los usuarios internos compartidos o de puesto.
- [ ] Crear capacidades granulares: supervisar, verificar pagos, preparar pedidos, empaquetar, controlar pedidos listos y despachar.
- [ ] Permitir asignar uno o varios empleados a tareas de preparación cuando ingresen pedidos simultáneos.
- [ ] Crear una cola operativa con responsables, prioridades, estados, fechas y tiempos por tarea.
- [ ] Separar el estado de la orden, el estado del pago y el estado operativo de preparación/despacho.
- [ ] Liberar la preparación únicamente después de que el administrador o el empleado autorizado confirme la transacción.
- [ ] Crear bandeja de transferencias pendientes, confirmadas y rechazadas con referencia, nota y auditoría.
- [ ] Permitir asignar pedidos preparados a repartidores o transportadoras sin confundir esa asignación con el picking interno.
- [ ] Controlar la disponibilidad y carga activa de cada repartidor para evitar asignaciones simultáneas incompatibles.
- [ ] Registrar quién tomó, preparó, verificó, empaquetó, despachó y reasignó cada pedido.
- [ ] Mantener la opción de cuentas personales para empleados estables y usuarios administrados para personal temporal.
- [ ] Definir el flujo de baja, expiración de invitaciones, revocación de permisos y cierre de sesiones de empleados.
- [ ] Evaluar la creación de pedidos por un administrador en nombre de un comprador únicamente como función futura auditada; no forma parte del flujo actual.

### Ajuste de la fase 3: pago previo solo en transferencias (31/12/2026)

Corrige la regla del commit `1b723cd`, que también bloqueaba los pedidos que se cobran al entregar.

- [x] Exigir `paymentStatus = paid` para pasar de `confirmed` a `preparing` solo si `paymentMethod = transferencia`.
- [x] Permitir preparar pedidos en efectivo y POS con el pago pendiente.
- [x] Actualizar la prueba unitaria para transferencia, efectivo y POS.
- [ ] Probar en el navegador un pedido en efectivo y otro por transferencia.

### Validación y pendiente conocido

- [x] Validar typecheck, build y diff del centro de operaciones con revisión manual de pagos.
- [ ] Actualizar `server/store.test.ts` para no depender del vendedor fijo `sellerId = 1`, inexistente en la base de datos compartida; la prueba falla por datos de entorno, no por la funcionalidad publicada.

## Antes del lanzamiento (pendiente)

Datos de EJEMPLO que hay que reemplazar por los reales:

- [ ] Reemplazar en `shared/business.ts` el correo (`info@mipymesmarket.com`), el teléfono (`+595 21 123 456`), la ciudad y el responsable que opera el sitio. Se usan en el pie de página, Contacto, Política de Privacidad, Términos y Soporte.
- [ ] Revisar con un abogado la Política de Privacidad (`/privacy`) y los Términos y Condiciones (`/terms`): son textos generales, no un asesoramiento legal.
- [ ] Revisar y completar el contenido de Sobre nosotros, Preguntas frecuentes, Guía del vendedor y Soporte para vendedores (`client/src/pages/InfoPages.tsx`).
- [ ] Actualizar la fecha "Última actualización" en `shared/business.ts` cuando cambien los textos legales.

Otros pendientes conocidos:

- [x] Dejar de devolver al navegador la clave privada de la pasarela (`payments.getConfig`) y guardarla cifrada (AES-256-GCM).
- [ ] Definir `PAYMENT_ENCRYPTION_KEY` (una frase larga y secreta) en las variables de entorno; si falta, se usa `JWT_SECRET`. Si esa clave cambia, hay que volver a cargar las claves de pasarela.
- [ ] Paginar el catálogo y la lista de productos (hoy se cargan todos juntos).
- [ ] Conectar el buscador del encabezado con el catálogo.
- [ ] Ignorar `backups/` en `.gitignore` y no subir respaldos al repositorio.
- [ ] Dejar el repositorio de GitHub en privado.
- [ ] Descartar la rama `vendedor`, ya absorbida por `categorias-clientes`.

## Fase futura: Sistema de anuncios dentro del marketplace

- [ ] Crear campañas de anuncios para productos y tiendas desde el dashboard del vendedor.
- [ ] Configurar creatividad del anuncio: imagen, título, descripción y enlace.
- [ ] Definir formatos y ubicaciones: inicio, catálogo, categoría, búsqueda, producto y tienda.
- [ ] Configurar fechas, presupuesto máximo y estado de la campaña.
- [ ] Implementar flujo `Borrador → Pendiente de revisión → Aprobado → Activo → Finalizado`.
- [ ] Crear revisión administrativa con opciones de aprobar, rechazar, pausar y reactivar.
- [ ] Identificar todos los anuncios como `Patrocinado` o `Publicidad`.
- [ ] Pausar automáticamente por presupuesto agotado, vencimiento, falta de stock o bloqueo de la tienda.
- [ ] Medir impresiones, clics, vistas, agregados al carrito, compras y conversión.
- [ ] Mostrar reportes de gasto y rendimiento al vendedor y métricas globales al administrador.
- [ ] Comenzar con presupuesto fijo por período y dejar CPC, CPM y subastas para una evaluación posterior.
- [ ] Diseñar tablas, permisos, atribución de ventas y conexión con pagos antes de programar la funcionalidad.


## Catálogo maestro global para superadministración

- [x] Crear la rama `superadministrador` desde `main` para desarrollar esta fase.
- [x] Añadir tabla independiente `catalogProducts`, sin precio ni stock por tienda, con migración aditiva `drizzle/0018_narrow_shiva.sql` (aplicada manualmente; historial de Drizzle registrado hasta 0018).
- [x] Integrar al panel superadministrador el alta/edición manual, búsqueda, activación/archivo lógico y carga CSV/TSV con plantilla y reporte de errores.
- [x] Proteger las operaciones del catálogo maestro para superadministradores y registrar las acciones administrativas.
- [x] Añadir cobertura de contrato y autorización para consulta, alta, edición, archivo y carga masiva.
- [ ] Integrar un flujo para que vendedores copien productos del catálogo maestro a su tienda como registros independientes, con edición/precio/stock propios; esta función no está incluida en esta fase.
- [ ] Completar validaciones finales y publicar la rama `superadministrador` en GitHub.


## Mejora: navegación lateral del superadministrador

- [x] Organizar accesos por grupos de plataforma y administración, con menú exclusivo de superadmin donde corresponde.
- [x] Añadir estado activo sincronizado con el scroll, sidebar compacto en escritorio y drawer en móvil.
- [x] Mover acceso al marketplace y cierre de sesión al pie del sidebar, con identificación del administrador.
- [x] Validar destinos de navegación, TypeScript y build de producción.


## Registro de cierre local: superadministrador

- [x] Implementar el catálogo maestro global y su integración en el dashboard administrativo.
- [x] Reorganizar la navegación del superadministrador en un sidebar responsivo y agrupado.
- [x] Validar con `pnpm check`, `pnpm build`, verificación de destinos y `git diff --check`.
- [x] Crear un commit local en la rama `superadministrador` con los cambios de esta fase.
- [x] Rebasar sobre `main` actualizado (`8a64e2d`), sin conflictos de código ni de migración.
- [x] Publicar la rama y abrir el PR #20 hacia `main`: https://github.com/d3n15-6/mipymes-commerce/pull/20
- [x] Ejecutar 3 pruebas focalizadas del catálogo; pasaron. En la suite completa hubo 3 fallos de permisos/datos de entorno, detallados en `AVANCE.md`.
- [ ] Verificar visualmente el sidebar en navegador; pendiente.


## Fase futura: Plataforma de extensiones y plugins estilo Shopify

Esta fase queda registrada como implementación futura. La base actual ya soporta tiendas, vendedores, productos, pedidos, pagos, delivery, permisos, eventos y notificaciones, pero todavía no existe una plataforma de aplicaciones de terceros.

- [ ] Definir una entidad independiente `stores` y, si corresponde, `storeMembers`, para que las extensiones se instalen por tienda y no dependan directamente de una cuenta de usuario.
- [ ] Diseñar el modelo multi-tenant para instalaciones de extensiones por tienda, configuración aislada y desinstalación segura.
- [ ] Diseñar tablas para `extensions`, `extensionInstallations`, `extensionScopes`, `extensionSettings`, `extensionApiKeys`, `extensionWebhooks`, `extensionWebhookDeliveries`, `extensionEvents` y `extensionVersions`.
- [ ] Crear una API pública versionada para productos, inventario, tiendas, pedidos y eventos, con autorización limitada al `sellerId`/tienda instalada.
- [ ] Implementar OAuth por aplicación, scopes como `read_products` y `write_orders`, rotación de credenciales y revocación de acceso.
- [ ] Implementar eventos y webhooks para `product.created`, `product.updated`, `order.created`, `order.paid`, `order.shipped` y otros eventos necesarios.
- [ ] Crear un sistema inicial de plugins internos para pagos, delivery, CRM, WhatsApp, analítica, marketing, importación y widgets de tienda.
- [ ] Crear pantallas de instalación, configuración, permisos, activación, desactivación y desinstalación por tienda.
- [ ] Añadir auditoría, reintentos, límites de uso, validación de firmas y aislamiento de errores de cada extensión.
- [ ] Definir el proceso de revisión, publicación y actualización de extensiones antes de abrir un catálogo para terceros.
- [ ] Mostrar primero el diseño de tablas y SQL, pruebas de aislamiento y plan de reversión; no ejecutar migraciones ni modificar la base activa sin aprobación.


## Estado confirmado hasta Ofertas (31/12/2026)

- [x] Registrar como fusionados en `main` los PR #21 (formas de pago por tienda), #22 (paginación del panel del vendedor y búsqueda sin distinguir mayúsculas), #23 y #25 (adaptaciones de Manus, Dockerfile y `/healthz`), #24 (descuentos por producto) y #26 (Ofertas muestra solo productos con descuento activo).
- [x] Confirmar la publicación privada del commit `0e014039d2d22fb38d36c7e0fa46452ea502e9de`, cuyo contenido corresponde a GitHub `main` en `1fcd6f1`.
- [x] Confirmar que 0019 se aplicó con drizzle-kit después del registro de 0018; se verificaron 20 registros y 29 tablas.

### Pendientes confirmados

- [ ] Probar en el navegador descuentos, Ofertas, pago por tienda, paginación y Delivery.
- [ ] Corregir que las tarjetas de Categorías Destacadas envían el nombre mientras el catálogo espera el número.
- [ ] Impedir SKU repetidos en la base de datos.
- [ ] Revisar el tope de 5.000 registros en la exportación de pedidos y la paginación en memoria de Clientes.
- [ ] Reponer en el checkout el aviso de pago contra entrega.
- [ ] Guardar el precio anterior al descuento en los pedidos.
- [ ] Revisar si quedan claves de pasarela sin cifrar.
- [ ] Decidir cuándo hacer público el sitio.

## Respaldo de la base de datos y de las imágenes

- [ ] Descargar fuera de Manus los respaldos existentes y guardarlos en un lugar privado.
- [ ] Elegir el destino principal (almacenamiento privado en la nube) y cifrar las copias.
- [ ] Mantener una segunda copia semanal en un disco externo o en la Mac.
- [ ] Automatizar el respaldo diario cuando haya ventas reales, conservando varias fechas.
- [ ] Probar la restauración en una base de prueba.
- [ ] No subir respaldos ni credenciales a GitHub.
- [ ] Permitir subir fotos de productos (hoy solo se guarda la URL) y respaldar también esos archivos.
