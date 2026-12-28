CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, name TEXT, category TEXT,
  price INTEGER, stock INTEGER, icon TEXT);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE, password TEXT);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, user_id INTEGER, address TEXT,
  total INTEGER, created TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS order_items(order_id INTEGER, product_id INTEGER, qty INTEGER, price INTEGER);

INSERT OR IGNORE INTO products(id,name,category,price,stock,icon) VALUES
(1,'Wireless Headphones','Electronics',2499,15,'1.png'),
(2,'Smart Watch','Electronics',3999,10,'2.png'),
(3,'Cotton T-Shirt','Fashion',499,50,'3.png'),
(4,'Running Shoes','Fashion',1899,20,'4.png'),
(5,'Coffee Mug','Home',299,40,'5.png'),
(6,'Desk Lamp','Home',899,25,'6.png'),
(7,'Backpack','Fashion',1299,30,'7.png'),
(8,'Notebook Set','Stationery',199,60,'8.png');
