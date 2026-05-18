import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbFile = path.resolve(process.cwd(), 'sqlite.db');
const dbExists = fs.existsSync(dbFile);
const db = new Database(dbFile);

db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS menus (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL DEFAULT 0,
  image TEXT,
  category_id INTEGER,
  is_featured INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(category_id) REFERENCES categories(id)
);
`);

const hasCategories = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
if (!hasCategories) {
  const insertCategory = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)');
  insertCategory.run('Servicios Digitales', 'Soluciones completas para empresas modernas.');
  insertCategory.run('Desarrollo Web', 'Proyectos a medida, landing pages y tiendas online.');
}

const hasProducts = db.prepare('SELECT COUNT(*) AS count FROM menus').get().count;
if (!hasProducts) {
  const categoryId = db.prepare('SELECT id FROM categories WHERE name = ?').get('Servicios Digitales')?.id || 1;
  const insertProduct = db.prepare(`INSERT INTO menus (name, description, price, image, category_id, is_featured) VALUES (?, ?, ?, ?, ?, ?)`);
  insertProduct.run('Consultoría TI', 'Evaluación estratégica y diseño de soluciones digitales para tu empresa.', 120.0, '', categoryId, 1);
  insertProduct.run('Sitio Web Corporativo', 'Sitio web premium con diseño responsive y administración fácil.', 420.0, '', categoryId, 1);
  insertProduct.run('Automatización de Procesos', 'Implementamos flujos que hacen crecer tu productividad.', 280.0, '', categoryId, 1);
}

export function getFeaturedMenus() {
  return db.prepare('SELECT menus.*, categories.name AS category_name FROM menus LEFT JOIN categories ON menus.category_id = categories.id WHERE is_featured = 1 ORDER BY created_at DESC LIMIT 3').all();
}

export function getAllMenus({ search = '', category = '' } = {}) {
  const conditions = ['1=1'];
  const params = {};
  if (search) {
    conditions.push('(menus.name LIKE @search OR menus.description LIKE @search)');
    params.search = `%${search}%`;
  }
  if (category) {
    conditions.push('categories.id = @category');
    params.category = Number(category);
  }
  return db.prepare(`SELECT menus.*, categories.name AS category_name FROM menus LEFT JOIN categories ON menus.category_id = categories.id WHERE ${conditions.join(' AND ')} ORDER BY menus.created_at DESC`).all(params);
}

export function getMenuById(id) {
  return db.prepare('SELECT * FROM menus WHERE id = ?').get(id);
}

export function createMenu(data) {
  const statement = db.prepare('INSERT INTO menus (name, description, price, image, category_id, is_featured) VALUES (?, ?, ?, ?, ?, ?)');
  return statement.run(data.name, data.description, data.price, data.image || '', data.category_id || null, data.is_featured ? 1 : 0);
}

export function updateMenu(id, data) {
  return db.prepare('UPDATE menus SET name = ?, description = ?, price = ?, image = ?, category_id = ?, is_featured = ? WHERE id = ?').run(data.name, data.description, data.price, data.image || '', data.category_id || null, data.is_featured ? 1 : 0, id);
}

export function deleteMenu(id) {
  return db.prepare('DELETE FROM menus WHERE id = ?').run(id);
}

export function getCategories() {
  return db.prepare('SELECT * FROM categories ORDER BY name ASC').all();
}

export function getCategoryById(id) {
  return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
}

export function createCategory(name, description) {
  return db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)').run(name, description);
}

export function updateCategory(id, name, description) {
  return db.prepare('UPDATE categories SET name = ?, description = ? WHERE id = ?').run(name, description, id);
}

export function deleteCategory(id) {
  return db.prepare('DELETE FROM categories WHERE id = ?').run(id);
}

export default db;
