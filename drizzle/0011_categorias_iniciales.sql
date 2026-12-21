-- Sin categorías, el vendedor no puede publicar productos. Solo se insertan si la tabla está vacía.
INSERT INTO `categories` (`name`)
SELECT c.name FROM (
  SELECT 'Alimentos y bebidas' AS name UNION ALL SELECT 'Ropa y accesorios' UNION ALL SELECT 'Hogar'
  UNION ALL SELECT 'Tecnología' UNION ALL SELECT 'Artesanías' UNION ALL SELECT 'Otros'
) AS c
WHERE NOT EXISTS (SELECT 1 FROM `categories`);
