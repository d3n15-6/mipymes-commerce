# Progreso del Proyecto MiPyMEs Marketplace

Este documento detalla el progreso de las funcionalidades implementadas para el marketplace de MiPyMEs.

## Funcionalidades Requeridas:

- [ ] Página de inicio con banner hero, categorías destacadas, productos/negocios en oferta y sección de MiPyMEs destacadas.
- [ ] Catálogo de productos y negocios con búsqueda, filtros por categoría, precio y ubicación, y vistas en grilla y lista.
- [ ] Ficha de producto/negocio con galería de imágenes, descripción, datos del vendedor, ubicación y botón de contacto.
- [ ] Registro e inicio de sesión diferenciado para compradores y vendedores/MiPyMEs.
- [ ] Panel de vendedor/MiPyME para publicar, editar y gestionar productos o anuncios propios.
- [ ] Carrito de compras con flujo de checkout básico.
- [ ] Directorio de tiendas/negocios MiPyME con perfil de empresa, logo y listado de productos.
- [ ] Sistema de valoraciones y reseñas de productos y vendedores.
- [ ] Wishlist / lista de favoritos para compradores.
- [ ] Diseño responsivo mobile-first con navegación superior, megamenú de categorías y footer con enlaces e información relevante.

## Configuración Inicial

- [x] Integración con repositorio GitHub y archivos de seguimiento (AVANCE.md, todo.md).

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
