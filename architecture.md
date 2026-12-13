# Arquitectura de MiPyMEs Market

## Stack y límites

La aplicación usa React 19 y Tailwind CSS 4 en el cliente, Express 4 como servidor, tRPC 11 para contratos tipados, Drizzle ORM sobre MySQL para persistencia y Recharts para visualizaciones. Manus OAuth provee autenticación y el servidor aplica autorización por rol y nivel administrativo.

El servidor se ejecuta mediante `pnpm dev` y Webdev lo administra en el puerto 3000. `client/public/manus-routes.json` es el manifiesto de rutas para Preview.

## Diseño visual elegido

- **Estilo:** panel operativo editorial, con navegación clara, superficies blancas, fondo slate y acentos azul/verde para comunicar confianza y control.
- **Principios:** densidad informativa legible, jerarquía por tarjetas, acciones sensibles claramente diferenciadas y responsividad antes que ornamentación.
- **Paleta:** azul para navegación y acciones, verde para estados saludables, ámbar para alertas preventivas y rojo para bloqueos.
- **Layout:** composición de resumen + paneles de decisión, con rankings y tablas que se adaptan horizontalmente en móvil.
- **Motivos distintivos:** badges de nivel, barras de ranking y tarjetas de estado con iconografía funcional.
- **Interacción:** las acciones destructivas o de alto impacto se explican y confirman; filtros y exportación actúan sobre el mismo conjunto visible de métricas.
- **Tipografía:** jerarquía sans-serif del sistema, títulos compactos y etiquetas pequeñas con alto contraste.
- **Esencia de marca:** el centro operativo confiable para que las MiPyMEs paraguayas vendan y crezcan dentro de un marketplace local.

## Backend y datos

Las consultas administrativas viven en `server/db.ts` y se exponen mediante `server/routers.ts`. El middleware `adminProcedure` valida rol y bloqueo; `adminWithLevel` restringe las mutaciones por nivel. Las tablas `adminModulePermissions` y `storeAdminPermissions` guardan personalizaciones, mientras que `adminActions` conserva auditoría.

`getAdminDashboardForPeriod` limita por fecha las agregaciones de órdenes, carritos y eventos. `getAdminAlerts` deriva alertas de rating, estado de tienda y catálogo activo sin depender de datos mock. La migración `0008_complete_arachne.sql` ajusta las tablas de permisos existentes de forma no destructiva.

## Entrega y validación

Los cambios se validan con `pnpm check`, pruebas Vitest focalizadas, `pnpm build`, solicitudes HTTP al Preview y el estado del comando administrado en Webdev. El repositorio mantiene su historial y `main` es la rama de sincronización del proyecto.
