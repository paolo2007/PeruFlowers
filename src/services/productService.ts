import { database } from './database';

export type Product = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  thumbnail: string;
};

type ProductsResponse = {
  products: Product[];
};

const API_URL =
  'https://raw.githubusercontent.com/paolo2007/PeruFlowers/main/data/products.json';

// Obtener productos desde GitHub
export async function getProductsFromAPI(): Promise<Product[]> {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error('No se pudo obtener el catálogo.');
  }

  const data: ProductsResponse = await response.json();

  return data.products;
}

// Obtener productos guardados en SQLite
export async function getLocalProducts(): Promise<Product[]> {
  const result = await database.execute(
    'SELECT * FROM products ORDER BY id DESC',
  );

  return result.rows as Product[];
}

// Cargar catálogo: primero consulta SQLite y, si está vacío, GitHub
export async function getProducts(): Promise<Product[]> {
  const localProducts = await getLocalProducts();

  if (localProducts.length > 0) {
    return localProducts;
  }

  const apiProducts = await getProductsFromAPI();

  for (const product of apiProducts) {
    await database.execute(
      `INSERT INTO products
       (title, description, category, price, thumbnail)
       VALUES (?, ?, ?, ?, ?)`,
      [
        product.title,
        product.description,
        product.category,
        product.price,
        product.thumbnail,
      ],
    );
  }

  return getLocalProducts();
}

// Crear producto
export async function createProduct(
  product: Omit<Product, 'id'>,
): Promise<void> {
  await database.execute(
    `INSERT INTO products
     (title, description, category, price, thumbnail)
     VALUES (?, ?, ?, ?, ?)`,
    [
      product.title,
      product.description,
      product.category,
      product.price,
      product.thumbnail,
    ],
  );
}

// Editar producto
export async function updateProduct(product: Product): Promise<void> {
  await database.execute(
    `UPDATE products
     SET title = ?, description = ?, category = ?, price = ?, thumbnail = ?
     WHERE id = ?`,
    [
      product.title,
      product.description,
      product.category,
      product.price,
      product.thumbnail,
      product.id,
    ],
  );
}

// Eliminar producto
export async function deleteProduct(id: number): Promise<void> {
  await database.execute('DELETE FROM products WHERE id = ?', [id]);
}
