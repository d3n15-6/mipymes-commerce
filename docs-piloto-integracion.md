# Estudio del piloto Apps Script y plan de adaptación

## Alcance del estudio

Se revisaron `/home/ubuntu/upload/Codigo.gs` y `/home/ubuntu/upload/Index.html`. El piloto es una tienda individual construida sobre Google Apps Script y Google Sheets. MiPyMEs Commerce es un marketplace multi-vendedor basado en React 19, TypeScript, Tailwind CSS, Express, tRPC, Drizzle y MySQL. Por eso se reutilizarán reglas y flujos, pero no se trasladará la infraestructura de hojas, `google.script.run`, sesiones propias ni HTML generado mediante strings.

## Matriz de capacidades

| Capacidad del piloto | Situación actual en MiPyMEs Commerce | Decisión | Fase propuesta |
|---|---|---|---|
| Catálogo, categorías y productos | Ya existen productos, categorías y dashboard de vendedor | Fortalecer SKU, unidad, activo, imágenes y validaciones | Catálogo e inventario |
| Carrito persistido | Ya existe carrito autenticado en MySQL | Conservarlo; `localStorage` solo puede apoyar visitantes | Checkout |
| Consolidación de cantidades | El checkout actual necesita validación centralizada | Implementar en servidor antes de crear la orden | Checkout seguro |
| Pedido mínimo y envío gratis | No están modelados como reglas completas por tienda | Añadir configuración por `sellerId` | Configuración de tienda |
| Delivery y horarios | No equivalen a la configuración del piloto | Diseñar configuración por tienda, zona y horario | Delivery |
| Métodos de pago y alias | Existe configuración de pasarelas PagoPar | Añadir métodos manuales/configurables sin exponer secretos | Pagos y configuración |
| Revalidación de precio y stock | Debe reforzarse en checkout server-side | Hacer cálculo atómico y evitar confiar en totales del cliente | Checkout seguro |
| Máquina de estados | Existen órdenes, pero el flujo operativo es más simple | Introducir transiciones explícitas y auditoría | Operación de pedidos |
| Cancelación y reposición de stock | No debe depender de una operación idempotente implícita | Registrar reserva/movimiento y reponer una sola vez | Inventario |
| Repartidores | No es una capacidad establecida del marketplace | Mantener como módulo opcional, no bloquear la primera integración | Delivery futuro |
| Importación CSV/TSV | No está incorporada como flujo completo | Adaptar parser, preview, validación y upsert por SKU/nombre | Importación |
| Administración genérica | Ya existe administración con permisos granulares | No copiar CRUD genérico; integrar módulos con permisos actuales | Dashboard |
| Búsqueda y filtros | Ya existen en catálogo y tiendas | Reusar UI y completar paginación server-side | Catálogo |
| Caché e índices en Sheets | El piloto usa CacheService y chunking | No duplicar esa capa sin medición; usar índices SQL y caché existente | Optimización posterior |
| Sincronización incremental | No hay versión global equivalente | Evaluar invalidación por cambios antes de crear un protocolo | Optimización posterior |
| Idempotencia | Necesaria para checkout, pagos e importación | Añadir claves de operación y restricciones únicas | Seguridad y confiabilidad |
| Rate limiting | Debe integrarse en endpoints sensibles | Aplicar a autenticación, reset, checkout, importación y webhooks | Seguridad |
| Autenticación por contraseña | MiPyMEs usa Manus OAuth | Conservar OAuth; no duplicar el hash/sesión del piloto | No migrar |
| Recuperación de clave | Depende del proveedor de autenticación actual | No copiar reset1/reset2 sin adaptar al flujo autorizado | Seguridad |
| Aviso por WhatsApp | No debe ser la única confirmación | Ofrecer enlace posterior a crear la orden | UX de pedidos |
| Dashboard de ventas | Ya existe analytics de vendedor y administración | Reusar agregaciones y sumar estados operativos | Analytics |
| Perfil de cliente | Ya existen perfiles | Revisar teléfono y dirección reutilizable para checkout | Checkout |

## Entidades y adaptación de datos

| Piloto | Destino actual o propuesto | Observación |
|---|---|---|
| `Categorias` | `categories` | Verificar alcance global versus categoría por tienda. |
| `Productos` | `products` | Añadir o revisar SKU, unidad, activo, stock y reglas de actualización. |
| `Usuarios` | `users`, `buyerProfiles`, `sellerProfiles` | No mezclar roles del piloto con la autorización existente. |
| `Pedidos` | `orders`, `orderItems` | Añadir estado operativo, actor, timestamps y referencia de idempotencia. |
| `Configuracion` | Configuración de tienda y `paymentGatewayConfigs` | Separar delivery, horario, moneda y métodos de pago de secretos. |
| `repartidor` | Futuras capacidades de usuario/perfil y asignación de orden | Requiere decisión de si la plataforma administra reparto propio. |

## Reglas que deben llegar al servidor

El servidor debe volver a consultar productos, precios, estado activo y stock; consolidar cantidades; validar dirección, teléfono, método de pago y pedido mínimo; calcular subtotal, delivery, descuento de envío y total; reservar o descontar stock bajo una operación segura; crear la orden y sus items; y devolver solamente el resultado confirmado. La interfaz React debe mostrar el resultado, pero no ser la autoridad del cálculo.

Los cambios de estado deben validarse contra una tabla de transiciones y el rol del actor. Una cancelación debe ser idempotente: si se reintenta, no puede reponer stock dos veces. La asignación de repartidor debe estar separada de la autorización para avanzar a `En camino` y debe auditar quién realizó cada cambio.

## Orden de implementación propuesto

1. Fortalecer checkout, stock, idempotencia y persistencia de items sin cambiar todavía toda la interfaz.
2. Añadir configuración por tienda para pedido mínimo, delivery, envío gratis, horarios y métodos de pago.
3. Añadir estados operativos y auditoría; dejar reparto como módulo opcional sujeto a decisión.
4. Añadir importación CSV/TSV de productos con previsualización, validación y reporte de filas.
5. Reescribir progresivamente las vistas del piloto como componentes React/TypeScript, empezando por catálogo, carrito, checkout y pedidos.
6. Evaluar sincronización incremental y caché únicamente después de medir consultas y concurrencia.

## Alcance de la primera fase de implementación

La primera fase funcional recomendada es checkout seguro e inventario: revisar el contrato tRPC de creación de órdenes, revalidar precios y stock en servidor, completar la persistencia de `orderItems`, limpiar el carrito únicamente después de una creación exitosa y cubrir reintentos con idempotencia. No incluye todavía importación, repartidores, nueva UI administrativa ni integración productiva de credenciales PagoPar.

## Verificación por fase

Cada fase debe pasar `pnpm check`, pruebas Vitest relevantes, `pnpm build`, `git diff --check` y una verificación de Preview. Los cambios documentales de esta fase no alteran el esquema ni el código funcional.
