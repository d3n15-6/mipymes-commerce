# Progreso del Proyecto MiPyMEs Marketplace

Este documento detalla el progreso de las funcionalidades implementadas para el marketplace de MiPyMEs.

## Funcionalidades Requeridas:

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

## Configuración Inicial

- [x] Integración con repositorio GitHub y archivos de seguimiento (AVANCE.md, todo.md).

- [x] Fase 12 sincronizada con `https://github.com/d3n15-6/mipymes-commerce`.

## Fase 1: Autenticación y Perfiles de Usuario

- [x] Extender esquema de base de datos con tablas de perfiles de comprador y vendedor.

- [x] Crear procedimientos tRPC para registro y gestión de perfiles diferenciados.

- [x] Implementar página de registro con formularios separados para compradores y vendedores.

## Fase 2: Página de Inicio y Navegación Principal

- [x] Crear componente de navegación con megamenú de categorías.

- [x] Crear componente de footer con enlaces e información.

- [x] Implementar página de inicio con banner hero, categorías destacadas y productos en oferta.

## Fase 3: Catálogo de Productos y Negocios

- [x] Extender esquema de base de datos con tablas de productos, categorías, reseñas y carrito.

- [x] Crear funciones de consulta para productos, categorías y carrito.

- [x] Implementar página de catálogo con búsqueda, filtros y vistas en grilla y lista.

## Fase 4: Ficha de Producto y Negocio

- [x] Crear página de detalle de producto con galería de imágenes.

- [x] Implementar descripción completa, datos del vendedor y ubicación.

- [x] Agregar botón de contacto y sistema de reseñas.

## Fase 5: Directorio de Tiendas MiPyME

- [x] Crear página de directorio de tiendas con búsqueda y filtros.

- [x] Implementar perfiles de empresa con información de contacto.

- [x] Agregar calificaciones y cantidad de productos por tienda.

## Fase 6: Panel de Vendedor

- [x] Crear panel de vendedor con estadísticas de tienda.

- [x] Implementar funcionalidad para publicar y gestionar productos.

- [x] Agregar configuración de tienda y visualización de órdenes.

## Fase 7: Carrito de Compras

- [x] Implementar página de carrito con gestión de cantidades.

- [x] Agregar sistema de códigos de descuento.

- [x] Crear flujo de checkout básico con resumen de orden.

## Fase 8: Sistema de Valoraciones, Reseñas y Wishlist

- [x] Crear página de reseñas y valoraciones de productos.

- [x] Implementar sistema de calificaciones por estrellas.

- [x] Crear página de wishlist con vistas en grilla y lista.

- [x] Agregar funcionalidad para agregar/remover favoritos.

- [x] Actualizar navegación con enlaces a reseñas y wishlist.

## Fase 9: Pulido de Diseño, Responsividad y Experiencia

- [x] Mejorar tipografía global con fuentes elegantes.

- [x] Agregar estilos de sombras y transiciones suaves.

- [x] Implementar componentes de gradientes y efectos hover.

- [x] Optimizar responsividad en móviles, tablets y desktop.

- [x] Verificar accesibilidad y estados de foco.

## Fase 10: Integración Backend y Datos Reales

- [x] Extender server/routers.ts con procedimientos para productos, carrito y wishlist.

- [x] Actualizar Catalog.tsx para consumir datos reales desde tRPC.

- [x] Actualizar Cart.tsx para consumir datos reales desde tRPC.

- [x] Reemplazar datos mock por consultas backend en componentes principales.

- [x] Agregar estados de carga y manejo de errores en vistas.

## Fase 11: Integración de Pagos con PagoPar

- [x] Extender esquema de base de datos con tablas de configuración de pagos y órdenes.

- [x] Crear funciones de consulta para gestión de configuración de pagos y órdenes.

- [x] Implementar procedimientos tRPC para pagos y órdenes (getConfig, saveConfig, create, updateStatus).

- [x] Crear página de configuración de pagos para vendedores (PaymentSettings.tsx).

- [x] Crear página de checkout mejorada con validación de formulario (Checkout.tsx).

- [x] Crear página de historial de órdenes para compradores (OrderHistory.tsx).

- [x] Mejorar validación de checkout con estado de formulario y mensajes de error.

- [x] Actualizar navegación con enlaces a órdenes y configuración de pagos.

- [x] Actualizar App.tsx con rutas de pagos, checkout e historial de órdenes.

## Fase 12: Inicio de Sesión y Verificación de Acceso

- [x] Crear página `/login` con diseño responsive y acceso seguro mediante Manus OAuth.

- [x] Registrar la ruta de login en `App.tsx`.

- [x] Actualizar `Navbar.tsx` para navegar a `/login` sin ejecutar OAuth durante el render.

- [x] Añadir enlace explícito a Catálogo en las vistas desktop y móvil del Navbar.

- [x] Extraer y probar la construcción de la URL OAuth con callback, nonce CSRF y tipo `signIn`.

- [x] Ejecutar typecheck, build de producción y pruebas Vitest (2 archivos, 2 pruebas aprobadas).

- [x] Verificar visualmente `/login` y hacer click en logo/inicio, Catálogo, Directorio, Iniciar sesión y Vender.

## Fase 13: Panel de Análisis para Vendedores

- [x] Crear agregaciones de ingresos, órdenes, ticket promedio y unidades vendidas por período.

- [x] Proteger las consultas de analytics para que cada vendedor solo vea sus propios datos.

- [x] Añadir tendencias diarias, distribución de estados y productos destacados con consultas SQL agregadas.

- [x] Integrar pestaña responsive de análisis en `SellerDashboard.tsx` con períodos de 7, 30 y 90 días.

- [x] Añadir visualizaciones de área, dona y barras con estados de carga y vacío.

- [x] Persistir `orderItems` durante el checkout para que las métricas usen ventas reales.

- [x] Corregir el resumen con `COUNT(DISTINCT o.id)` y alinear ingresos entre resumen y tendencia.

- [x] Cubrir permisos, períodos, validación de items y contrato con 6 pruebas Vitest.

- [x] Validar typecheck, pruebas y build; verificar por navegador la pestaña Análisis y su protección de acceso.

- [x] Sincronizar la Fase 13 con GitHub en el commit `743f149d`.

## Próximas Mejoras (Opcional)

## Verificación de regresión del catálogo del vendedor (2026-12-27)

- [x] Verificar que `1b3ab89 fix: guardar categoria al editar productos` ya está incluido en `HEAD`, `official/main`, `origin/main` y `official/vendedor`; no fue necesario reaplicarlo.
- [x] Confirmar que `SellerDashboard.tsx` envía `categoryId` al editar y que `products.update` valida la categoría global/propia, el vendedor propietario y el estado de tienda antes de persistir.
- [x] Confirmar que `getMine` devuelve productos activos e inactivos, mientras el catálogo público y las tiendas públicas ocultan los productos con `isActive = 0`.
- [x] Mejorar el panel con toasts de éxito/error para crear, editar, desactivar y reactivar productos; los errores de categoría o permisos ya no quedan silenciosos.
- [x] Cubrir con pruebas la edición de categoría, eliminación lógica, reactivación, ocultamiento público y aislamiento entre vendedores.
- [x] Validar con 5 pruebas focalizadas, `pnpm check`, `pnpm build` y `git diff --check`; no se ejecutaron migraciones.

## Fase 14: Página Interna de Tienda desde el Directorio

- [x] Registrar la ruta `/seller/:id` y conectar el botón `Ver Tienda` del directorio.

- [x] Añadir el procedimiento público `stores.getById` con perfil empresarial y productos activos.

- [x] Crear `SellerStore.tsx` con información de contacto, estado vacío y catálogo de productos.

- [x] Enlazar cada producto de la tienda con su ficha existente `/product/:id`.

- [x] Añadir pruebas del contrato público y validación del identificador.

- [x] Verificar en navegador la tienda real y el estado sin productos; ejecutar 8 pruebas Vitest, typecheck y build.

- [x] Dejar preparada la fase para commit y sincronización con GitHub.

## Fase 15: Directorio Real, Filtros por Tienda y Seguimiento

- [x] Reemplazar el listado mock del Directorio por `stores.list` desde tRPC.

- [x] Añadir búsqueda por tienda/ciudad/categoría y ordenamiento por calificación o cantidad de productos.

- [x] Añadir búsqueda y filtros de categoría/precio/nombre dentro de cada tienda.

- [x] Crear tabla `storeFollows` y procedimientos protegidos para seguir/dejar de seguir tiendas.

- [x] Restringir el seguimiento exclusivamente al rol `buyer` y cubrir vendedores no autorizados en pruebas.

- [x] Integrar botón de seguimiento con estados de carga, autenticación y toasts.

- [x] Validar con 13 pruebas Vitest, typecheck, build de producción, navegación real y controles visibles en navegador.

## Fase 16: Dashboard Administrativo de MiPyMEs Market

- [x] Crear `AdminDashboard.tsx` con resumen de ventas, órdenes, carritos abandonados, usuarios, tiendas y bloqueos.

- [x] Incorporar un gráfico Recharts de ventas por tienda y tablas administrativas responsive para usuarios y MiPyMEs.

- [x] Añadir métricas por tienda, productos más vendidos, rating, compras y visitas.

- [x] Añadir telemetría mínima de visitas y dispositivos, además de género opcional en el perfil comprador.

- [x] Proteger consultas y mutaciones con `adminProcedure`; solo administradores pueden acceder al dashboard y moderar.

- [x] Añadir bloqueo/desbloqueo de usuarios y tiendas; las tiendas bloqueadas dejan de aparecer públicamente y no pueden publicar productos.

- [x] Registrar auditoría de bloqueos/desbloqueos con administrador, objetivo, motivo y fecha; mostrarla dentro del panel.

- [x] Aplicar migraciones `0005_tricky_photon.sql` y `0006_fluffy_vanisher.sql`, ejecutar 15 pruebas Vitest, typecheck, build y verificar la ruta protegida en navegador.

## Fase 17: Permisos Administrativos Diferenciados

- [x] Añadir `users.adminLevel` con niveles `superadmin`, `moderator` y `analyst`; el propietario se conserva como superadministrador.

- [x] Crear middleware `adminWithLevel` para aplicar permisos en tRPC de forma centralizada.

- [x] Permitir dashboard, listados y auditoría en modo lectura para los tres niveles.

- [x] Permitir bloqueo/desbloqueo únicamente a superadministradores y moderadores.

- [x] Permitir cambiar niveles administrativos únicamente a superadministradores.

- [x] Añadir gestión visual de administradores y etiqueta de nivel en el dashboard.

- [x] Aplicar migración `0007_colossal_vengeance.sql`, ejecutar 16 pruebas Vitest, typecheck y build.

## Datos de demostración del Dashboard

- [x] Añadir al checklist las mejoras futuras de filtros/exportación, alertas, permisos por módulo, confirmación modal y permisos por tienda.

- [x] Completar las tablas faltantes `orders`, `orderItems` y `paymentGatewayConfigs` en la base activa para que las métricas puedan consultarse.

- [x] Cargar cuatro tiendas demo con cuatro artículos cada una: Artesanías Ñandutí, Tecno Guaraní, Sabores del Paraguay y Moda Yvoty.

- [x] Cargar compradores demo, órdenes completadas/pendientes/canceladas/reembolsadas, carritos abandonados, reseñas y eventos de visitas por dispositivo y género.

- [x] Verificar agregados por tienda: Tecno Guaraní ₲1.015.000, Moda Yvoty ₲865.000, Artesanías Ñandutí ₲795.000 y Sabores del Paraguay ₲488.000 en ventas consideradas por el dashboard.

## Fase 18: Analítica avanzada, alertas y permisos granulares

- [x] Añadir filtro administrativo por 7, 30 y 90 días para ventas, órdenes, carritos, productos, visitas, dispositivos y género.

- [x] Añadir exportación CSV y vista de impresión PDF respetando el permiso de exportación del administrador.

- [x] Crear alertas automáticas por rating bajo, tienda bloqueada y tienda sin productos activos.

- [x] Crear tablas `adminModulePermissions` y `storeAdminPermissions`, con índices únicos y mutaciones protegidas para el superadministrador.

- [x] Integrar matrices visuales por módulo y por tienda en el panel administrativo.

- [x] Añadir confirmación modal antes de modificar el nivel de otro administrador.

- [x] Ampliar `admin.test.ts` con contratos, lectura de matrices y rechazos por nivel; validar 8 pruebas administrativas/analíticas.

- [x] Registrar el manifiesto `client/public/manus-routes.json` y declarar `pnpm dev` como runtime administrado de Webdev.

- [x] Typecheck, Preview HTTP y servidor administrado verificados; la migración `0008_complete_arachne.sql` se aplicó de forma no destructiva sobre las tablas de permisos existentes.

- [ ] Configurar credenciales reales por vendedor y completar la integración de creación de pagos PagoPar.

- [ ] Implementar integración real con API de PagoPar para generación de tokens y transacciones.

- [ ] Crear webhook de confirmación de pago y página de confirmación exitosa/cancelada.

- [ ] Implementar persistencia de items de orden y limpieza de carrito tras checkout.

- [ ] Agregar integración con Stripe como segunda opción de pago.

- [ ] Implementar notificaciones por correo para confirmación de órdenes.

- [ ] Crear sistema de mensajería entre compradores y vendedores.

- [x] Implementar panel de análisis para vendedores con estadísticas de ventas.

## Fase futura: Agente IA omnicanal por MiPyME

Esta fase queda planificada, no implementada. La arquitectura recomendada es n8n como orquestador por tienda, conectado a los webhooks/API de MiPyMEs Market y a un agente con herramientas restringidas al vendedor correspondiente. Para llamadas entrantes se requerirá además un proveedor de telefonía con audio bidireccional en tiempo real; n8n coordinará el flujo, pero no sustituirá por sí solo la capa de telefonía ni WebSocket.

- [ ] Configurar activación multi-tenant y credenciales aisladas por vendedor.

- [ ] Sincronizar catálogo, stock, precios, pedidos y FAQ con el agente de cada tienda.

- [ ] Añadir chat web y canales externos definidos por cada vendedor.

- [ ] Incorporar agente de voz para llamadas entrantes con español, portugués, inglés y detección/cambio de idioma.

- [ ] Añadir memoria de conversación por cliente/tienda y herramientas con alcance por `sellerId`.

- [ ] Escalar a vendedor real cuando falte información, exista una solicitud sensible o el cliente lo pida.

- [ ] Entregar al vendedor resumen, idioma, intención, productos, datos de contacto y contexto para continuar.

- [ ] Persistir consentimiento, transcripción, resumen, auditoría y retención con controles de privacidad.

- [ ] Medir calidad, latencia, costo, conversiones recuperadas y tasa de transferencia humana antes de activarlo globalmente.

## Fase futura: Estudio e integración progresiva del piloto de tienda

Se recibieron `Codigo.gs` e `Index.html`, un piloto basado en Apps Script y Google Sheets. El piloto incluye un esquema configurable de categorías, productos, usuarios, pedidos y configuración; roles de administrador, repartidor y cliente; búsqueda, filtros, paginación, caché indexada, sincronización incremental, límites de intentos, idempotencia, bloqueo concurrente, importación CSV/TSV, reglas de stock, delivery, estados de pedido y aviso por WhatsApp.

La decisión es utilizarlo como referencia funcional y trasladar su lógica a React/TypeScript, tRPC, Drizzle y MySQL por fases. No se migrará a Google Sheets como base de datos, no se copiará `google.script.run` y se conservará Manus OAuth. La primera implementación incorpora el esquema y el checkout seguro; la importación, los repartidores y la máquina de estados completa quedan para fases posteriores.

- [x] Leer y clasificar el backend Apps Script y la interfaz HTML del piloto.

- [x] Identificar capacidades reutilizables y dependencias específicas de Google Sheets.

- [x] Diseñar contratos tRPC y tablas para configuración de tienda, inventario, checkout idempotente y auditoría inicial.

- [ ] Integrar importación masiva de productos en el dashboard del vendedor.

- [x] Integrar reglas server-side de checkout, pedido mínimo, envío gratis y stock atómico.

- [x] Integrar máquina de estados y reposición segura al cancelar; la asignación de repartidor queda pendiente.

- [x] Adaptar la vista React/TypeScript de checkout al contrato seguro y a la configuración pública de la tienda.

- [x] Añadir al formulario de nuevo producto URL pública de imagen y checkbox de producto activo/inactivo; ampliar tRPC con validación de URL, stock y estado.

- [x] Añadir edición de productos en el panel y eliminación lógica protegida mediante `products.delete`, conservando el registro y ocultándolo del catálogo con `isActive = 0`.

- [x] Validar esta fase con typecheck, 17 pruebas Vitest, build de producción y `git diff --check`.

## Fase 19: Panel de vendedor con datos reales

- [x] Añadir `products.getMine`, protegido por rol, para administrar productos activos e inactivos del vendedor autenticado.
- [x] Eliminar completamente `mockSellerData`, `mockProducts` y el estado local de productos de `SellerDashboard.tsx`.
- [x] Conectar creación, edición y desactivación lógica de productos a mutaciones tRPC/MySQL, invalidando el catálogo después de cada cambio.
- [x] Cargar categorías reales desde `products.getCategories` y enviar el `categoryId` real al crear productos.
- [x] Mostrar métricas reales de `analytics.seller`, perfil real, órdenes reales y configuración real de `sellerStoreSettings`.
- [x] Mostrar productos inactivos con etiqueta y permitir reactivarlos mediante edición; `products.delete` conserva la fila y usa `isActive = 0`.
- [x] Añadir estados de carga, error y vacío para las consultas principales del dashboard.
- [x] Validar con `pnpm check`, 17 pruebas Vitest, `pnpm build` y `git diff --check`.

## Fase 20: Máquina de estados de pedidos y reposición de stock

- [x] Definir transiciones válidas `Pendiente → Confirmada → Preparando → En camino → Entregada`.
- [x] Mantener compatibilidad con estados históricos `completed` y `refunded`.
- [x] Restringir transiciones por rol: el vendedor administra sus órdenes, el comprador solo cancela sus órdenes pendientes y el administrador puede operar órdenes autorizadas.
- [x] Registrar cada cambio en `orderStatusHistory` con estado anterior, nuevo estado, actor, nota y fecha.
- [x] Reponer stock al cancelar dentro de la misma transacción que cambia el estado.
- [x] Hacer la reposición idempotente mediante `inventoryMovements.operationKey`, evitando doble reposición ante reintentos.
- [x] Exponer `orders.getHistory` para consultar la trazabilidad de una orden autorizada.
- [x] Añadir controles de transición al panel del vendedor y etiquetas actualizadas en el historial del comprador.
- [x] Cubrir el contrato de estados y endpoints; validar con 19 pruebas Vitest, typecheck, build y `git diff --check`.

## Fase 21: Acceso por rol para clientes y vendedores

- [x] Añadir selector visual `Soy Cliente` / `Soy Vendedor` en la página de login.
- [x] Mantener Manus OAuth como autenticación segura, sin crear contraseñas paralelas ni credenciales almacenadas en texto plano.
- [x] Sincronizar automáticamente `users.role` con el perfil buyer o seller después del registro y en cada nuevo inicio de sesión.
- [x] Redirigir compradores al marketplace, vendedores a `/seller-dashboard`, administradores a `/admin-dashboard` y cuentas sin perfil a `/register`.
- [x] Conservar la elección Cliente/Vendedor al pasar del login al registro.
- [x] Actualizar la sesión después de crear el perfil para habilitar inmediatamente el acceso correcto.
- [x] Reparar sesiones antiguas desde el servidor consultando el perfil real antes de aplicar permisos del marketplace.
- [x] Validar con 19 pruebas Vitest, typecheck, build y `git diff --check`.

## Fase 22: Notificaciones internas para comprador y vendedor

- [x] Crear la tabla `notifications` y aplicar la migración aditiva `0010_internal_notifications.sql` en la base activa.
- [x] Generar un aviso al vendedor cuando se crea una nueva orden.
- [x] Generar avisos para comprador y vendedor cuando una orden cambia de estado.
- [x] Exponer `notifications.list`, `unreadCount`, `markRead` y `markAllRead` con protección por usuario destinatario.
- [x] Crear la página `/notifications` con estados de carga, error, vacío, lectura individual y lectura masiva.
- [x] Añadir contador de no leídas y enlaces responsive en el Navbar.
- [x] Cubrir el contrato tRPC con 20 pruebas Vitest y validar typecheck, build y `git diff --check`.

## Fase 23: Gestión de delivery y repartidores

- [x] Añadir tablas para repartidores propios, transportadoras nacionales y asignaciones de entrega.
- [x] Registrar repartidores por tienda con teléfono, vehículo, disponibilidad y departamentos de cobertura.
- [x] Permitir registrar transportadoras configurables para envíos interdepartamentales y guardar código de seguimiento.
- [x] Incorporar endpoints tRPC protegidos para consultar, registrar y asignar delivery sin cruzar tiendas.
- [x] Permitir avisar una entrega únicamente después de que la orden esté confirmada o en preparación, como control posterior a la revisión del pago.
- [x] Exigir una asignación activa de repartidor o transportadora antes de pasar una orden a `En camino`.
- [x] Integrar la gestión visual en el panel del vendedor, junto a las órdenes y sus acciones de estado.
- [x] Generar notificación interna de nueva entrega para el repartidor propio y registrar la asignación para transportadoras.
- [x] Crear la migración aditiva `0011_delivery_management.sql`; no se ejecutó sobre la base activa en esta fase.
- [x] Validar con typecheck, build y `git diff --check` antes de sincronizar `main`.

## Fase 24: Portal operativo de repartidores

- [x] Asociar entregas a la cuenta autenticada del repartidor mediante `deliveryDrivers.userId`.
- [x] Crear la ruta `/driver-portal` con bandeja protegida de entregas asignadas.
- [x] Permitir al repartidor aceptar la entrega, marcarla como recogida y confirmar la entrega.
- [x] Validar server-side que cada repartidor solo opere asignaciones vinculadas a su cuenta.
- [x] Actualizar la orden a `Entregada` cuando el repartidor confirma una orden que estaba `En camino`.
- [x] Añadir navegación responsive `Mis Entregas` para cuentas con rol `driver`.
- [x] Registrar el seguimiento mediante webhooks/API de transportadoras como trabajo futuro, sin implementarlo en esta fase.

## Fase 25: Importación masiva de productos

- [x] Añadir carga de archivos CSV y TSV desde el panel del vendedor.
- [x] Detectar automáticamente coma o tabulador y normalizar encabezados con alias en español e inglés.
- [x] Validar nombre, precio, stock, URL de imagen, categoría y estado activo por fila.
- [x] Resolver categorías por ID o nombre de categoría existente.
- [x] Crear productos nuevos con los campos requeridos y limitar la carga a 1.000 filas.
- [x] Actualizar por SKU; si no existe SKU, actualizar por nombre dentro de la tienda del vendedor.
- [x] Conservar valores actuales cuando las celdas de actualización llegan vacías.
- [x] Mostrar resumen de creados, actualizados y errores con número de fila.
- [x] Invalidar el catálogo del vendedor después de una importación exitosa.
- [x] Validar con typecheck, pruebas y build antes de sincronizar `main`.

## Fase 26: Categorías del marketplace y categorías propias de la tienda

- [x] Verificar en la base real de Bodega Oneline que existen las cinco categorías del marketplace y las categorías propias `Bebidas` y `Panificados`.
- [x] Confirmar que los valores mostrados como `Categorías 3` y `Categorías 30002` eran una representación incorrecta de IDs en la interfaz, no nombres almacenados incorrectamente.
- [x] Mantener el selector y filtro de productos conectado a la consulta combinada de categorías globales y categorías propias del vendedor.
- [x] Agregar la mutación tRPC protegida `products.updateCategory` para editar exclusivamente categorías propias de la tienda autenticada.
- [x] Agregar el icono de edición junto al nombre de cada categoría propia, con edición inline de nombre y descripción.
- [x] Impedir la edición de categorías globales, categorías de otras tiendas y nombres duplicados dentro de la misma tienda.
- [x] Invalidar la consulta de categorías después de crear o editar para reflejar los cambios inmediatamente.
- [x] Validar con `pnpm check` y `pnpm build`; no se agregaron migraciones ni cambios de esquema.

## Fase 27: Formas de pago por tienda en el checkout

- [x] Reemplazar la intersección global de formas de pago por una selección independiente para cada tienda del carrito.
- [x] Preseleccionar la primera forma válida configurada por cada tienda y mostrar el bloque correspondiente en el checkout.
- [x] Mostrar el alias de transferencia y el monto de efectivo únicamente para la tienda que tenga seleccionada esa forma.
- [x] Bloquear la confirmación cuando alguna tienda no tenga formas válidas o carezca de selección.
- [x] Cambiar `orders.checkout` para recibir `payments: [{ sellerId, method }]`.
- [x] Validar server-side todas las selecciones antes de crear cualquier pedido y conservar la validación existente de cada orden.
- [x] Agregar pruebas para tiendas sin métodos en común, métodos distintos, método no permitido y selección faltante.
- [x] Validar con `pnpm check` y `pnpm build`; las pruebas focalizadas de pagos pasan sin usar la base de producción.
- [ ] Resolver los tres fallos preexistentes de la suite completa en un trabajo separado de configuración/datos de prueba.

## Fase futura: Sistema de anuncios y promociones del marketplace

Esta fase queda registrada como planificación; todavía no está implementada. El sistema deberá diferenciar claramente la publicidad patrocinada del contenido orgánico y requerirá revisión administrativa antes de publicar campañas.

- [ ] Crear campañas desde el dashboard del vendedor para promocionar productos o tiendas.
- [ ] Permitir definir imagen, título, texto y enlace de destino del anuncio.
- [ ] Permitir seleccionar formatos y ubicaciones: producto destacado, tienda destacada, banner principal, categoría y resultados de búsqueda.
- [ ] Configurar fecha de inicio, fecha de finalización y presupuesto máximo por campaña.
- [ ] Crear estados de campaña: `draft`, `pending_review`, `approved`, `active`, `finished`, `rejected` y `paused`.
- [ ] Crear panel administrativo para revisar, aprobar, rechazar, pausar y reactivar anuncios.
- [ ] Mostrar una etiqueta visible `Patrocinado` o `Publicidad` en cada anuncio.
- [ ] Detener automáticamente una campaña cuando termine, consuma su presupuesto, el producto quede sin stock o la tienda sea bloqueada.
- [ ] Registrar impresiones, clics, productos vistos, agregados al carrito, compras y tasa de conversión.
- [ ] Mostrar al vendedor presupuesto utilizado, gasto, resultados y rendimiento de cada campaña.
- [ ] Mostrar al administrador métricas globales, anuncios activos, campañas rechazadas y ventas atribuidas.
- [ ] Definir inicialmente un modelo sencillo de presupuesto fijo por período antes de evaluar CPC, CPM o subastas.
- [ ] Diseñar las tablas, permisos, métricas, reglas de atribución y validaciones necesarias antes de implementarlo.
- [ ] Integrar el cobro de campañas mediante la pasarela disponible, sin mezclarlo con el pago de pedidos.
## Fase futura: Centro de operaciones de tienda y empleados

El alcance actual se limita a supermercados, quioscos, bijouterie y otras tiendas de productos. La operación gastronómica queda fuera de esta fase y se reserva para un futuro panel especializado, con flujo y estados propios.

### Fase 1: vista operativa inicial para tiendas

- [x] Crear la ruta protegida `/seller-operations` con una vista separada del panel comercial.
- [x] Mostrar una cola inicial de pedidos agrupada por recepción, confirmados, preparación y despacho.
- [x] Mostrar indicadores de pedidos activos, pagos pendientes, pedidos en preparación y confirmados.
- [x] Permitir buscar pedidos por número, forma de pago o dirección.
- [x] Mantener esta primera entrega en modo consulta, sin crear empleados ni alterar transiciones existentes.
- [ ] Validar visualmente la cola con pedidos reales o de prueba antes de agregar acciones operativas.

### Fase 2: revisión del pedido y validación manual del pago

- [x] Abrir el detalle operativo de un pedido desde la cola.
- [x] Mostrar estado, dirección, método elegido, total y productos del pedido.
- [x] Reutilizar `PaymentCollection` para registrar efectivo, transferencia o POS sin duplicar la lógica existente.
- [x] Actualizar la cola después de registrar el cobro.
- [ ] Probar con pedidos reales o de prueba los casos de pago pendiente, pago registrado y pedido cancelado.

### Fase 3: liberar la preparación únicamente con pago registrado

- [x] Validar en el servidor que un pedido solo pase de `confirmed` a `preparing` con `paymentStatus = paid`.
- [x] Mantener la validación fuera de la interfaz para impedir el bypass desde otros clientes.
- [x] Agregar prueba unitaria para pagos pendientes y pagos registrados.
- [ ] Probar la transición completa con una base de datos configurada y un pedido real o de prueba.

Las siguientes fases continuarán con pagos, tareas, empleados, permisos y auditoría.

- [ ] Mantener el flujo actual: comprador realiza checkout, la tienda valida manualmente el pago y luego libera el pedido.
- [ ] Crear un centro operativo para recepción, validación de pagos, preparación, empaquetado y despacho.
- [ ] Permitir que el administrador opere solo todos los pedidos en tiendas pequeñas.
- [ ] Agregar cuentas propias por invitación para empleados permanentes con permisos individuales y auditoría por persona.
- [ ] Agregar usuarios internos administrados por el vendedor para personal temporal, turnos y pruebas.
- [ ] Definir permisos separados para supervisor, verificador de pagos, preparador, empaquetador y encargado de despacho.
- [ ] Crear una cola de pedidos y tareas para distribuir trabajo entre varios empleados simultáneamente.
- [ ] Registrar responsable, fecha, hora, notas y cambios de cada tarea operativa.
- [ ] Separar estado de pedido, estado de pago y estado de preparación/despacho.
- [ ] Impedir que un pedido pase a preparación hasta que un usuario autorizado confirme la transferencia o el pago acordado.
- [ ] Mantener el delivery como etapa posterior, con asignación independiente a repartidor o transportadora.
- [ ] Controlar disponibilidad y carga activa de repartidores para evitar asignaciones incompatibles.
- [ ] Permitir revocar invitaciones, desactivar usuarios, expirar accesos y conservar la auditoría.
- [ ] Mantener fuera de alcance la creación de pedidos por administradores hasta definir un flujo auditado en nombre del comprador.

### Ajuste de la fase 3: pago previo solo en transferencias (31/12/2026)

Corrige la regla del commit `1b723cd`, que también bloqueaba los pedidos que se cobran al entregar.

- [x] Exigir `paymentStatus = paid` para pasar de `confirmed` a `preparing` solo si `paymentMethod = transferencia`.
- [x] Permitir preparar pedidos en efectivo y POS con el pago pendiente.
- [x] Actualizar la prueba unitaria para transferencia, efectivo y POS.
- [ ] Probar en el navegador un pedido en efectivo y otro por transferencia.

### Validación de la actualización de operaciones

- [x] Integrar la revisión manual de pagos en el detalle operativo mediante `PaymentCollection`.
- [x] Validar `pnpm check`, `pnpm build` y `git diff --check` sin errores de código.
- [ ] Corregir la prueba heredada `server/store.test.ts`: actualmente usa `sellerId = 1`, pero ese perfil no existe en la base de datos compartida; no es un error del centro de operaciones.

## Fase 27: Catálogo maestro global y navegación de superadministrador

- [x] Añadir al dashboard administrativo el catálogo maestro global, con alta/edición manual, carga CSV/TSV, permisos y auditoría.
- [x] Crear la tabla `catalogProducts` y la migración aditiva `drizzle/0018_narrow_shiva.sql`; la migración se aplicó manualmente y el historial de Drizzle quedó registrado hasta 0018.
- [x] Organizar el dashboard con un sidebar agrupado y responsivo, estado activo por desplazamiento, modo compacto en escritorio, drawer móvil y acceso al perfil/acciones.
- [x] Rebasar la rama sobre `main` actualizado (`8a64e2d`); no hubo conflictos de código ni colisión de migración (la `0018` sigue a la `0017` remota).
- [x] Validar la integración: `pnpm check`, `pnpm build`, `git diff --check` y 3 pruebas focalizadas del catálogo pasaron.
- [x] Publicar `superadministrador` y abrir el [PR #20 hacia main](https://github.com/d3n15-6/mipymes-commerce/pull/20); está abierto y GitHub informa estado `CLEAN`.
- [ ] La suite completa reportó 3 fallos: la matriz de permisos de analista devolvió cero módulos; falta `PAYMENT_ENCRYPTION_KEY`/`JWT_SECRET` para una prueba de cifrado; y `server/store.test.ts` espera un vendedor demo `sellerId = 1` que no existe en la base compartida. Los dos últimos son dependencias del entorno/datos; la función de matriz no fue modificada por esta rama.
- [ ] Verificar visualmente el sidebar en navegador.

## Descuentos por producto (30/12/2026)

- [x] Pestaña "Descuentos" y precio promocional calculado en el servidor.
- [x] Aplicar `drizzle/0019_old_wallop.sql` con drizzle-kit; se verificaron 20 registros y 29 tablas.
- [ ] Probar en el navegador con una base de prueba.

## Fase futura: Plataforma de extensiones y plugins estilo Shopify

Esta fase queda planificada y no está implementada. La base actual está preparada para funcionalidades de comercio y módulos internos, con vendedores, tiendas, productos, pedidos, pagos, delivery, permisos, eventos y notificaciones. Aún falta construir la capa de aplicaciones instalables por terceros.

- [ ] Definir una entidad independiente `stores` y membresías de tienda para desacoplar la instalación de extensiones de una cuenta individual.
- [ ] Diseñar el aislamiento multi-tenant de cada instalación, sus configuraciones y sus credenciales.
- [ ] Diseñar las entidades `extensions`, `extensionInstallations`, `extensionScopes`, `extensionSettings`, `extensionApiKeys`, `extensionWebhooks`, `extensionWebhookDeliveries`, `extensionEvents` y `extensionVersions`.
- [ ] Diseñar una API pública versionada para catálogo, inventario, tiendas, pedidos y eventos.
- [ ] Implementar OAuth por aplicación, scopes de lectura/escritura, rotación de claves y revocación.
- [ ] Implementar eventos y webhooks para productos, pedidos, pagos y despacho.
- [ ] Crear primero plugins internos para pagos, delivery, CRM, WhatsApp, analítica, marketing, importación y widgets.
- [ ] Crear interfaz de instalación, configuración, permisos, activación, desactivación y desinstalación por tienda.
- [ ] Añadir auditoría, límites de uso, reintentos, firmas de webhook y aislamiento de fallos.
- [ ] Definir revisión, publicación, versionado y actualización antes de habilitar un catálogo público de extensiones.
- [ ] Preparar diseño SQL, pruebas de aislamiento y reversión antes de cualquier migración; no se modificó la base activa en esta planificación.

## Estado confirmado hasta Ofertas (31/12/2026)

- [x] Registrar como fusionados en `main` los PR #21 (formas de pago por tienda), #22 (paginación del panel del vendedor y búsqueda sin distinguir mayúsculas), #23 y #25 (adaptaciones de Manus, Dockerfile y `/healthz`), #24 (descuentos por producto) y #26 (Ofertas muestra solo productos con descuento activo).
- [x] Confirmar la publicación privada del commit `0e014039d2d22fb38d36c7e0fa46452ea502e9de`, cuyo contenido corresponde a GitHub `main` en `1fcd6f1`.
- [x] Confirmar que la migración 0018 se aplicó manualmente, que el historial de Drizzle quedó registrado hasta 0018 y que 0019 se aplicó con drizzle-kit; se verificaron 20 registros y 29 tablas.

### Pendientes confirmados

- [ ] Probar en el navegador descuentos, Ofertas, pago por tienda, paginación y Delivery.
- [ ] Corregir que las tarjetas de Categorías Destacadas envían el nombre mientras el catálogo espera el número.
- [ ] Impedir SKU repetidos en la base de datos.
- [ ] Revisar el tope de 5.000 registros en la exportación de pedidos y la paginación en memoria de Clientes.
- [ ] Reponer en el checkout el aviso de pago contra entrega.
- [ ] Guardar el precio anterior al descuento en los pedidos.
- [ ] Revisar si quedan claves de pasarela sin cifrar.
- [ ] Decidir cuándo hacer público el sitio.
