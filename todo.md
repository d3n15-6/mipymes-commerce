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

## Próxima fase sugerida

- [ ] Aplicar la misma matriz granular a cada procedimiento operativo de moderación y gestión de catálogo.
- [ ] Diseñar la integración real de PagoPar con credenciales por vendedor y webhook de confirmación.
- [ ] Añadir notificaciones persistentes cuando una alerta de cumplimiento cambie de estado.
