# Base de datos de Medusa para el caso MiPyMEs Commerce

**Conclusión:** Medusa utiliza PostgreSQL como base de datos principal. Redis cumple funciones de infraestructura, como eventos, caché, bloqueos y ejecución de workflows; no sustituye a PostgreSQL como repositorio central de productos, clientes, carritos, pedidos y pagos. Para MiPyMEs Commerce, el cambio de MySQL + Drizzle a PostgreSQL + el modelo de datos de Medusa sería una migración importante, no una simple sustitución del driver.

## Qué base de datos utiliza Medusa

La guía oficial de instalación de Medusa requiere PostgreSQL instalado y configura la aplicación mediante `DATABASE_URL` con una conexión `postgres://...`. El starter actual de Medusa también declara PostgreSQL como requisito local. La documentación oficial consultada no presenta MySQL como motor alternativo para la instalación actual de Medusa. [1] [2]

El modelo principal es relacional. PostgreSQL almacena los datos permanentes de commerce y de los módulos instalados. Los ejemplos oficiales de migraciones generan SQL PostgreSQL con columnas como `text`, `timestamptz`, claves primarias y `deleted_at`. [3]

## Cómo se organizan los datos en Medusa

Medusa divide el modelo en módulos. Un módulo contiene modelos de datos, un servicio y la lógica de un dominio. El modelo se define con el Data Model Language de Medusa. El servicio puede generar operaciones CRUD y luego ser utilizado por rutas, workflows, jobs y subscribers. [3] [4]

Las tablas no se concentran en un único esquema propio como ocurre actualmente en MiPyMEs Commerce. Productos, carritos, órdenes, pagos, inventario, regiones, clientes, usuarios y otros dominios pertenecen a módulos separados. Esta organización reduce el acoplamiento entre dominios y facilita reemplazar providers o extender funcionalidades.

Medusa genera migraciones por módulo mediante su CLI. El flujo documentado es crear o cambiar un modelo, ejecutar `db:generate` y aplicar los cambios con `db:migrate`. En producción también se recomienda ejecutar migraciones y sincronizar module links antes de iniciar la aplicación. [3] [5]

Los modelos reciben automáticamente campos de fecha como `created_at`, `updated_at` y `deleted_at`. Las relaciones entre modelos de módulos diferentes se expresan mediante `module links`, que crean tablas de asociación. Esto permite vincular un vendor custom con productos y órdenes sin modificar directamente los modelos internos de los módulos de commerce. [3] [6]

## Qué papel cumple Redis

Redis es una dependencia de infraestructura, no la base transaccional principal. En Medusa Cloud, la documentación identifica Redis para el Event Module, el proveedor de caché, el proveedor de locking y el Workflow Engine Module. Cada entorno tiene un Redis aislado. [7]

En autoalojamiento, la guía general de despliegue requiere PostgreSQL y Redis. La aplicación se separa en modo server, que atiende las APIs y el Admin, y modo worker, que procesa jobs, subscribers y tareas de fondo. La guía recomienda al menos 2 GB de RAM para la aplicación autoalojada. [2]

En desarrollo se pueden utilizar módulos locales o en memoria. La documentación indica que Redis puede omitirse localmente y que Medusa puede usar alternativas en memoria. En producción, Redis es importante para distribuir eventos, coordinar workers, bloquear recursos compartidos y conservar el estado de ejecución de workflows. [7] [8]

La separación práctica es:

| Responsabilidad | Medusa |
|---|---|
| Productos, variantes y precios | PostgreSQL |
| Clientes, usuarios y direcciones | PostgreSQL |
| Carritos, líneas y órdenes | PostgreSQL |
| Pagos y estados de pagos | PostgreSQL, con provider externo para procesar el pago |
| Inventario y reservas | PostgreSQL |
| Relaciones entre módulos | PostgreSQL mediante module links |
| Eventos asíncronos | Redis Event Module en producción |
| Caché | Redis Caching Module en producción |
| Bloqueos distribuidos | Redis Locking Module o provider compatible |
| Estado y ejecución de workflows | Redis Workflow Engine en producción |
| Imágenes y archivos | Provider de archivos, normalmente S3 u otro almacenamiento externo |

## Comparación con la base actual

MiPyMEs Commerce utiliza Drizzle ORM sobre MySQL. El esquema actual está definido directamente en `drizzle/schema.ts` con tablas como `users`, `buyerProfiles`, `sellerProfiles`, `products`, `cartItems`, `orders`, `orderItems`, `paymentGatewayConfigs`, `analyticsEvents` y permisos administrativos.

| Tema | Medusa | MiPyMEs Commerce |
|---|---|---|
| Motor principal | PostgreSQL | MySQL |
| Acceso a datos | Modelos DML, servicios de módulos y MikroORM incluido en el framework | Drizzle ORM y funciones SQL propias |
| Migraciones | Por módulo, generadas con CLI de Medusa | Archivos Drizzle en `drizzle/` |
| IDs y nombres | Modelos generados por módulos; ejemplos con IDs text y tablas snake_case | IDs numéricos autoincrementales y nombres camelCase |
| Fechas | `created_at`, `updated_at`, `deleted_at` automáticos en modelos Medusa | Fechas declaradas manualmente en cada tabla |
| Relaciones | Relaciones internas y module links | Relaciones consultadas manualmente; el schema revisado no declara foreign keys |
| Productos | Productos, variantes, precios y extensiones | Producto simple con `sellerId`, `price`, `stock` e imagen |
| Inventario | Items, ubicaciones, reservas, disponibilidad y kits | Campo `stock` dentro de `products` |
| Pedidos | Módulo de órdenes integrado con workflows | `orders` y `orderItems` propias |
| Multi-vendedor | Requiere módulo custom, links y split de órdenes | `sellerId` directo en productos y órdenes |
| Cache/eventos/workflows | Redis y módulos de infraestructura | No existe aún una capa equivalente integrada |
| Backup gestionado | Disponible en Medusa Cloud según plan | Depende del proveedor de MySQL/Webdev |

## Diferencias importantes para nuestro caso

### El cambio de motor no es neutro

Las consultas actuales usan sintaxis y tipos de MySQL. `server/db.ts` contiene SQL con funciones como `DATE_SUB`, `CURDATE` y agregaciones específicas. PostgreSQL requiere adaptar esas consultas, fechas, tipos, índices y manejo de transacciones.

También habría que migrar los datos de IDs numéricos a los identificadores y convenciones del modelo que se adopte en Medusa. No es necesario copiar literalmente todos los IDs internos de Medusa, pero sí crear un mapa estable entre usuarios, tiendas, productos, órdenes y líneas históricas.

### Medusa ofrece más integridad operativa, pero exige adoptar su forma de trabajo

La ventaja de Medusa no es solamente PostgreSQL. El valor está en combinar módulos, servicios, workflows, eventos, links y migraciones. Si se usa Medusa conservando todas las consultas y tablas custom del backend actual, se duplicará la lógica y se perderá gran parte del beneficio.

El checkout actual crea una orden y luego sus items mediante operaciones separadas. La arquitectura de Medusa permite construir workflows con pasos, reintentos y compensaciones. Migrar esta parte implicaría rediseñar cómo se validan precios, disponibilidad, pagos, stock y estados de orden.

### Redis añade capacidad y operación

Redis permitiría soportar eventos de pedidos, notificaciones, n8n, locks de inventario y workers separados. También añade infraestructura, secretos, monitoreo, respaldo y recuperación. Para el volumen inicial de MiPyMEs Commerce, no conviene incorporarlo solo por seguir el stack de Medusa; tendría sentido cuando existan jobs, eventos y concurrencia que lo justifiquen.

### Medusa Cloud simplifica la operación, pero crea dependencia de plataforma

Medusa Cloud proporciona PostgreSQL y Redis administrados por entorno, aislamiento entre ambientes y backups según el plan. En autoalojamiento, el equipo debe administrar ambos servicios, aplicar migraciones, mantener server y worker, y configurar los módulos de producción. [9] [10]

Esto debe compararse con el entorno Webdev actual, que ya administra el servidor del proyecto. Una migración a Medusa también requeriría decidir si se usa Medusa Cloud, PostgreSQL/Redis externos o infraestructura propia.

## Qué implicaría para el marketplace paraguayo

La base de Medusa puede soportar mejor un marketplace con variantes, inventario real, reservas, múltiples regiones, promociones y workflows. Sin embargo, PostgreSQL no resuelve por sí solo las necesidades particulares del proyecto:

- El módulo de vendedores seguiría siendo custom.
- La división de un carrito en subórdenes por vendedor seguiría siendo custom.
- PagoPar por vendedor requeriría un provider y lógica de credenciales, webhooks y conciliación.
- Los permisos por módulo y por tienda seguirían requiriendo integración con la administración actual o una solución compatible.
- Las métricas de tiendas, carritos abandonados, dispositivos, género y alertas seguirían siendo lógica propia.
- Manus OAuth requeriría un adaptador si se conserva como identidad principal.

## Opciones para MiPyMEs Commerce

| Opción | Ventaja | Riesgo | Recomendación |
|---|---|---|---|
| Mantener MySQL + Drizzle | Sin migración ni interrupción; menor costo operativo | Hay que construir inventario, workflows y eventos | Mejor para la fase actual |
| Migrar todo a PostgreSQL + Medusa | Más módulos de commerce y workflows listos | Reescritura de API, datos, pagos, auth y marketplace | No recomendar ahora |
| Usar PostgreSQL manteniendo backend propio | Evolución relacional y mejor compatibilidad futura | No obtiene automáticamente módulos ni workflows de Medusa | Solo si MySQL se vuelve limitante |
| Spike aislado de Medusa | Permite medir split de órdenes e inventario sin tocar producción | Requiere tiempo adicional | Recomendado como prueba futura |
| Convivencia temporal | Permite migrar por dominios | Dos fuentes de verdad y sincronización compleja | Solo con un plan de migración formal |

## Recomendación para el caso de estudio

No recomiendo migrar ahora la base de datos actual a PostgreSQL solo para adoptar Medusa. El proyecto todavía se encuentra en una etapa donde el mayor valor está en completar correctamente el modelo de marketplace, pagos por vendedor, checkout y permisos. Cambiar el motor antes de fijar esos dominios aumentaría el riesgo sin resolver automáticamente el split de órdenes ni PagoPar.

Sí recomiendo adoptar tres decisiones de diseño inspiradas en Medusa mientras se mantiene MySQL:

1. Separar dominios mediante servicios y módulos internos: catálogo, inventario, órdenes, pagos, marketplace, analítica y administración.
2. Añadir migraciones, índices y foreign keys reales para las relaciones críticas antes de aumentar el volumen de datos.
3. Diseñar workflows de checkout e implementar eventos de dominio con idempotencia, dejando una interfaz que luego pueda conectarse a Redis o n8n.

Si una fase posterior demuestra que se necesitan variantes complejas, reservas de inventario, múltiples ubicaciones, workers y eventos distribuidos, el siguiente paso debe ser un spike aislado con PostgreSQL y Medusa. El spike debe importar datos de prueba, representar dos tiendas en un carrito, generar subórdenes, usar un provider de pago simulado y validar el consumo desde una pantalla React. No debe conectarse a PagoPar real ni a datos de producción.

## Referencias

[1]: https://docs.medusajs.com/learn/installation "Instalación local de Medusa"
[2]: https://docs.medusajs.com/learn/deployment/general "Despliegue general de Medusa"
[3]: https://docs.medusajs.com/learn/fundamentals/data-models "Modelos de datos de Medusa"
[4]: https://docs.medusajs.com/learn/fundamentals/modules "Módulos de Medusa"
[5]: https://docs.medusajs.com/learn/fundamentals/module-links "Module links de Medusa"
[6]: https://docs.medusajs.com/learn/fundamentals/workflows "Workflows de Medusa"
[7]: https://docs.medusajs.com/cloud/redis "Redis administrado de Medusa Cloud"
[8]: https://docs.medusajs.com/resources/infrastructure-modules "Módulos de infraestructura de Medusa"
[9]: https://docs.medusajs.com/cloud/database "Base de datos administrada de Medusa Cloud"
[10]: https://docs.medusajs.com/cloud/redis "Redis por entorno en Medusa Cloud"
