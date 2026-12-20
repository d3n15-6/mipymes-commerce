# Medusa frente a MiPyMEs Commerce

**Conclusión:** Medusa es una base headless de commerce más completa y modular que la implementación actual de MiPyMEs Commerce. Puede reducir el trabajo en catálogo, carrito, checkout, inventario, precios, pagos, regiones y eventos. No resuelve por sí sola el marketplace paraguayo: la documentación oficial exige crear el módulo de vendedores, sus relaciones, APIs protegidas, división de órdenes y dashboard de vendedores. Sustituir el backend actual por Medusa sería una migración arquitectónica, no una instalación.

## Qué es Medusa en GitHub

El repositorio oficial [`medusajs/medusa`](https://github.com/medusajs/medusa) describe Medusa como una plataforma open-source de commerce con un framework integrado para construir tiendas DTC, B2B, marketplaces, plataformas de distribución y sistemas POS. Está organizado como un monorepo de paquetes para la aplicación, el framework, módulos de commerce, proveedores de infraestructura, dashboard administrativo, CLI, plugins y pruebas.

La instalación actual requiere Node.js 22.22 o superior y PostgreSQL. Redis puede omitirse localmente, aunque se utiliza para eventos y otras necesidades de producción según la configuración. La documentación consultada identifica Medusa v2.23.1.

Medusa utiliza un modelo open-core. El núcleo está bajo MIT, pero [`ENTERPRISE-LICENSE.md`](https://github.com/medusajs/medusa/blob/develop/ENTERPRISE-LICENSE.md) identifica RBAC, SSO mediante OIDC y auditoría como materiales Enterprise sujetos a acuerdo comercial. Esto importa porque MiPyMEs Commerce ya tiene permisos administrativos y auditoría propios.

## Puntos fuertes de Medusa como arquitectura headless

### Backend y storefront separados

Medusa expone la lógica de commerce mediante APIs. El storefront oficial actual es el [`dtc-starter`](https://github.com/medusajs/dtc-starter), basado en Next.js, pero la receta de marketplace indica que también se puede construir un storefront propio con cualquier stack que consuma las APIs. La experiencia del comprador no queda atada al panel administrativo ni a una plantilla visual.

MiPyMEs Commerce también separa React del servidor Express, aunque ambos viven dentro del mismo proyecto y el contrato se consume mediante tRPC. Medusa aporta APIs y módulos de commerce preparados; nuestra aplicación aporta una experiencia específica para MiPyMEs paraguayas.

### Módulos de commerce aislados

Medusa ofrece módulos para productos, variantes, carritos, clientes, pedidos, pagos, precios, promociones, fulfillment, inventario, ubicaciones de stock, regiones, canales de venta, impuestos, traducciones, usuarios y autenticación. Cada módulo encapsula modelos y servicios.

En el proyecto actual, esos dominios están concentrados en `drizzle/schema.ts`, `server/db.ts` y `server/routers.ts`. La implementación es más pequeña hoy, pero cada nueva capacidad exige añadir tablas, consultas, validaciones y procedimientos tRPC manualmente.

### Workflows con compensación

Medusa define workflows como ejecuciones durables compuestas por pasos. Cada paso puede tener una compensación para revertir cambios si una operación posterior falla. También permite acciones asíncronas y reutilización desde rutas API, subscribers y jobs.

Esto es útil para checkout, reserva de inventario, autorización de pago, creación de órdenes, fulfillment y notificaciones. En MiPyMEs Commerce, `orders.create` inserta la orden y luego sus líneas mediante `Promise.all`. No se observa un workflow transaccional con compensación.

### Inventario preparado para operaciones reales

El módulo de inventario de Medusa contempla variantes, múltiples ubicaciones, reservas, disponibilidad y kits. El proyecto actual guarda un campo `stock` directamente en `products`. Ese diseño sirve para una primera tienda, pero no representa variantes, depósitos, reservas ni movimientos de inventario.

### Extensibilidad mediante módulos y module links

Medusa usa `module links` para asociar modelos de módulos diferentes. La receta oficial de marketplace propone crear un módulo de vendedores y vincularlo con productos y órdenes. Los vínculos se almacenan en tablas propias sin acoplar directamente los modelos.

Este patrón permite añadir vendedor, comisión, aprobación, plan, reputación o relación con una tienda conservando los módulos estándar.

### Proveedores de pago extensibles

Medusa permite crear un proveedor propio extendiendo `AbstractPaymentProvider`. El provider se registra en la configuración y puede habilitarse por región. Esto abre una vía formal para PagoPar, Stripe u otras pasarelas.

Nuestra implementación actual guarda `gateway`, `publicKey` y `privateKey` en `paymentGatewayConfigs` por vendedor. Todavía no representa sesiones de pago, autorización, captura, reembolso, webhook, idempotencia ni conciliación.

### Eventos y subscribers

Medusa emite eventos de commerce como `order.placed` y permite reaccionar mediante subscribers asíncronos. Esto facilita emails, ERP, n8n, analítica y notificaciones sin bloquear el flujo principal. Ofrece un event module local y otro basado en Redis.

En MiPyMEs Commerce, esas automatizaciones tendrían que implementarse como código Express, tareas externas o webhooks propios. n8n sigue siendo posible, pero habría que definir manualmente eventos, contratos y reintentos.

### Autenticación y actores personalizados

El módulo de autenticación de Medusa incluye credenciales, proveedores sociales, actores custom, verificación de email, MFA y providers personalizados. La receta de marketplace propone actores y rutas específicas para administradores de vendedores.

MiPyMEs Commerce usa Manus OAuth y distingue comprador, vendedor y administrador mediante `users.role`, además de los niveles `superadmin`, `moderator` y `analyst`. Mantener Manus OAuth sería importante si se evalúa Medusa.

## Comparación técnica

| Área | Medusa | MiPyMEs Commerce actual | Impacto |
|---|---|---|---|
| Modelo | Motor headless modular | Marketplace custom para Paraguay | Medusa cubre más commerce; nuestra app cubre mejor lo local |
| Frontend | APIs desacopladas; starter Next.js | React 19, Tailwind 4, Wouter y tRPC | No sería obligatorio abandonar el diseño actual |
| Backend | Módulos, rutas API y workflows | Express, tRPC y Drizzle | Cambiar contratos y lógica sería costoso |
| Base de datos | PostgreSQL | MySQL | Requiere migración de datos y consultas |
| Productos | Variantes, precios y extensiones | Producto simple con seller, precio, stock e imagen | Medusa gana en catálogo complejo |
| Marketplace | Receta custom para vendors y split de órdenes | sellerProfiles y orden con un sellerId | Medusa ofrece mejores primitivas, pero tampoco viene listo |
| Inventario | Ubicaciones, reservas, disponibilidad y kits | Campo stock en producto | Brecha funcional importante |
| Pagos | Providers estándar y custom | Configuración por vendedor | PagoPar requiere desarrollo en ambos enfoques |
| Auth | Providers, actores y MFA | Manus OAuth, roles y bloqueo | Reemplazar OAuth ampliaría mucho el alcance |
| Permisos | RBAC/auditoría Enterprise según licencia | Permisos y auditoría custom | Medusa puede añadir costo/licencia |
| Analítica | Eventos y datos de commerce | Dashboard custom con métricas locales | El dashboard seguiría siendo propio |
| Infraestructura | PostgreSQL, Redis y server/worker | MySQL y servidor administrado | Aumenta operación y costos |

## Mayores retos de replicar Medusa en el proyecto actual

### Modelo de datos

Habría que pasar de tablas simples a un modelo con productos y variantes, precios, regiones, monedas, promociones, pagos, fulfillment, inventario por ubicación, reservas, clientes, direcciones y estados de órdenes. También habría que conservar productos, reseñas, tiendas y estadísticas existentes.

### Migración de MySQL a PostgreSQL

La migración afectaría tipos, índices, consultas SQL, fechas, agregaciones, migraciones y respaldos. Tendría que hacerse como fase independiente, con mapeo de identificadores, validación de conteos y plan de reversión.

### Contratos de API

El cliente usa procedimientos tRPC como `products.getBySeller`, `cart.addItem`, `orders.create`, `admin.dashboard` y `payments.saveConfig`. Medusa expone rutas y APIs propias. Cambiar hooks, tipos, errores, autenticación y checkout sería una migración del frontend, aunque se mantenga React.

### Marketplace multi-vendedor

Medusa no convierte automáticamente una tienda en marketplace. La receta oficial pide un módulo de vendors, vínculos, APIs protegidas, división de órdenes y extensiones del Admin.

La orden actual tiene un único `sellerId`. Un carrito con productos de varias tiendas necesitaría pedido padre, subórdenes, reparto de descuentos y envíos, pagos separados, comisiones, reembolsos y liquidaciones. Este sería uno de los puntos de mayor riesgo.

### PagoPar por vendedor

Un provider custom de Medusa no resuelve automáticamente credenciales separadas, webhooks por tienda, idempotencia, conciliación, comisiones, reembolsos ni liquidaciones. Además, la configuración actual almacena `privateKey` como texto. Antes de cualquier migración habría que diseñar cifrado, rotación, ocultamiento y auditoría.

### Manus OAuth y administración

Medusa tiene su propio sistema de auth y actores. MiPyMEs Commerce depende de Manus OAuth y tiene permisos por módulo, permisos por tienda, confirmación de cambios de nivel y auditoría. Sería necesario crear un adaptador o reemplazar identidad y autorización.

RBAC, OIDC y auditoría aparecen como Enterprise en la licencia actual de Medusa. Esa condición debe revisarse antes de basar el control administrativo del marketplace en esos módulos.

### Dashboard de negocio

El Admin de Medusa es extensible, pero no entrega automáticamente carritos abandonados por tienda, ranking de visitas, dispositivos, género, alertas de incumplimiento ni permisos de exportación con la lógica del proyecto. Ese dashboard seguiría siendo desarrollo custom.

### Infraestructura y operación

Medusa añade PostgreSQL, Redis para producción, CORS, server, worker, almacenamiento y posiblemente búsqueda externa. Su documentación recomienda separar server y worker en producción y señala al menos 2 GB de RAM para una aplicación autoalojada.

### Migración progresiva

Durante una migración podrían coexistir dos modelos de productos, dos sistemas de pedidos y dos contratos de autenticación. Si no se define una fuente única de verdad, aparecerán inconsistencias. Importar Medusa y descartar el backend actual reduce código inicial, pero arriesga perder el progreso realizado.

## Recomendación

No recomiendo reemplazar MiPyMEs Commerce por Medusa en la fase actual. El proyecto ya tiene autenticación Manus, diseño de marketplace, perfiles de vendedores, órdenes, PagoPar configurable, analítica y administración. Medusa es más útil ahora como referencia arquitectónica y como posible backend futuro si el catálogo, inventario, checkout multi-vendedor y operación superan la capacidad razonable del código propio.

La opción de menor riesgo es adoptar sus patrones de forma selectiva: diseñar pedido padre y subórdenes por vendedor, evolucionar productos hacia variantes y SKU, crear checkout transaccional con idempotencia, definir eventos de dominio, publicar webhooks seguros para n8n y cifrar credenciales por vendedor.

Si posteriormente se prueba Medusa, debe ser un spike aislado, sin migrar producción. Ese spike debería modelar un vendedor, un producto, un carrito con dos tiendas, una suborden por vendedor, un provider de pago simulado y una pantalla React existente consumiendo el flujo. Solo después de validarlo tendría sentido estimar una migración real.

## Referencias

[1]: https://github.com/medusajs/medusa "Repositorio oficial de Medusa"
[2]: https://docs.medusajs.com/resources/recipes/marketplace "Marketplace Recipe de Medusa"
[3]: https://docs.medusajs.com/learn/fundamentals/framework "Medusa Framework"
[4]: https://docs.medusajs.com/resources/commerce-modules "Commerce Modules de Medusa"
[5]: https://docs.medusajs.com/learn/fundamentals/workflows "Workflows de Medusa"
[6]: https://docs.medusajs.com/learn/fundamentals/module-links "Module Links de Medusa"
[7]: https://docs.medusajs.com/resources/commerce-modules/inventory "Inventory Module de Medusa"
[8]: https://docs.medusajs.com/resources/commerce-modules/payment/payment-provider "Payment Module Provider de Medusa"
[9]: https://docs.medusajs.com/resources/commerce-modules/auth "Auth Module de Medusa"
[10]: https://docs.medusajs.com/learn/fundamentals/events-and-subscribers "Events and Subscribers de Medusa"
[11]: https://docs.medusajs.com/learn/installation "Instalación local de Medusa"
[12]: https://docs.medusajs.com/learn/deployment "Deployment de Medusa"
[13]: https://github.com/medusajs/dtc-starter "DTC Starter oficial de Medusa"
[14]: https://github.com/medusajs/medusa/blob/develop/ENTERPRISE-LICENSE.md "Licencia Enterprise de Medusa"
