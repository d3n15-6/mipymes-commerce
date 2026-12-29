# Pull Request: categorías y clientes del vendedor

## Verificación previa

En la rama `vendedor` no existía una sección para crear categorías propias por tienda. El panel solo consumía `products.getCategories`, que devolvía las categorías globales del marketplace.

Tampoco existía un módulo de clientes. El vendedor podía ver el nombre, correo y datos de contacto únicamente dentro del detalle de cada pedido, pero no podía buscar clientes, agregarlos, importarlos ni filtrarlos.

La referencia visual de clientes solicitada no estaba disponible en el entorno; sí estaba disponible `apps-ecommerce-orders.html`, que se utilizó como referencia del contexto administrativo de comercio electrónico.

## Cambios realizados

### Categorías de tienda

- Se agregó la pestaña `Categorías` al panel vendedor.
- Permite crear categorías propias con nombre y descripción breve.
- Muestra las categorías generales del marketplace junto con las propias de la tienda.
- Las categorías creadas quedan asociadas al `sellerId` del vendedor.
- Se permite que distintas tiendas utilicen nombres iguales sin afectar sus categorías.
- Se agregaron procedimientos tRPC protegidos para listar y crear categorías.

### Clientes

- Se agregó la pestaña `Clientes` al panel vendedor.
- Lista clientes que realizaron pedidos a la tienda.
- Muestra nombre, correo, teléfono, ciudad, último pedido, cantidad de pedidos y total comprado.
- Permite buscar por nombre, correo, teléfono o ciudad.
- Incluye filtros: todos, con pedidos y agregados/importados.
- Permite agregar clientes manualmente.
- Permite importar hasta 1.000 clientes desde CSV.
- El CSV acepta encabezados en español o inglés:

```csv
name,email,phone,address,city,notes
María López,maria@example.com,0981123456,Av. Central 123,Asunción,Cliente frecuente
```

- Incluye un enlace para descargar una plantilla CSV.
- Los clientes manuales/importados quedan asociados exclusivamente al vendedor.
- Los clientes provenientes de pedidos se calculan a partir de las órdenes de la tienda.

## Base de datos

La migración `drizzle/0013_short_tigra.sql` realiza lo siguiente:

- Crea `sellerCustomers`.
- Agrega `sellerId` a `categories`.
- Elimina la unicidad global del nombre de categoría para permitir nombres iguales en tiendas diferentes.

Aplicar la migración en el entorno configurado con:

```bash
pnpm db:push
```

La migración debe revisarse y aplicarse contra la base de datos del entorno antes de probar alta de categorías, alta de clientes o importación CSV.

## Archivos principales

- `client/src/components/SellerCategories.tsx`
- `client/src/components/SellerCustomers.tsx`
- `client/src/pages/SellerDashboard.tsx`
- `server/routers.ts`
- `server/db.ts`
- `drizzle/schema.ts`
- `drizzle/0013_short_tigra.sql`

## Validación

- `pnpm check`: correcto.
- `pnpm build`: correcto.
- `git diff --check`: correcto.

Persisten únicamente los avisos previos del proyecto sobre variables de analítica ausentes y el tamaño del bundle de frontend; no bloquean la compilación.
