# Requisitos del marketplace MiPyMEs Market

## Producto

MiPyMEs Market es un marketplace para MiPyMEs de Paraguay. Debe permitir descubrir tiendas, consultar productos, gestionar carrito y checkout, registrar órdenes y ofrecer herramientas diferenciadas para compradores, vendedores y administradores.

## Administración y cumplimiento

El panel `/admin-dashboard` es exclusivo para usuarios administradores no bloqueados. Los niveles son `superadmin`, `moderator` y `analyst`:

- `superadmin` tiene control total, incluyendo niveles administrativos y matrices personalizadas.
- `moderator` puede revisar métricas, auditoría y moderar usuarios o tiendas.
- `analyst` puede consultar métricas, listados, auditoría y alertas en modo lectura.

Los cambios de moderación y permisos deben quedar auditados con actor, objetivo, motivo y fecha. Cambiar el nivel de un administrador debe requerir confirmación explícita en un modal.

## Analítica

El dashboard debe mostrar ventas, órdenes, carritos abandonados, tiendas, productos, rating, compras, visitas, dispositivos y distribución por género. Las métricas administrativas se filtran por 7, 30 o 90 días cuando la métrica representa actividad temporal.

Las alertas automáticas actuales son: rating bajo, tienda bloqueada y tienda sin productos activos. Las exportaciones CSV y PDF/impresión deben respetar la capacidad de exportar del administrador.

## Permisos granulares

El superadministrador puede seleccionar un administrador y editar permisos por módulo (`dashboard`, `moderation`, `analytics`, `administrators`, `exports`) con capacidades de ver, gestionar y exportar. También puede asignar a ese administrador permisos de ver o gestionar tiendas MiPyME concretas.

Las tablas `adminModulePermissions` y `storeAdminPermissions` son persistentes y poseen claves únicas para evitar duplicados por administrador/módulo y administrador/tienda.

## Integridad y entrega

El proyecto conserva React, Tailwind CSS, tRPC, Drizzle ORM, MySQL y Manus OAuth. Las rutas fuente deben reflejarse en `client/public/manus-routes.json`. Los cambios funcionales deben acompañarse de typecheck, pruebas focalizadas y build antes de sincronizar `main`.
