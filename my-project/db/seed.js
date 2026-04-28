const db = require('./database');
const bcrypt = require('bcryptjs');

const adminPassword = bcrypt.hashSync('qwerty123', 10);
const userPassword = bcrypt.hashSync('qwerty123', 10);
//2 id - user

const insertUser = db.prepare(`
    INSERT INTO users (username, email, password, role)
    VALUES (?, ?, ?, ?)`);

insertUser.run("admin", "admin@mail.ru", adminPassword, "admin");
insertUser.run("user", "user@mail.ru", userPassword, "user");


console.log('Создано 2 пользователя');

const insertArticle = db.prepare(`
    INSERT INTO articles (title, description, imageUrl, createdBy) 
    VALUES (?, ?, ?, ?)
`);

const article1 = insertArticle.run (
    'Как выбрать идеальную плойку: новинки 2026 года',
    'Рассматриваем ключевые параметры выбора плойки: материалы покрытия (керамика, турмалин, титан), диаметр насадки и температурные режимы. Приводится обзор лучших моделей 2026 года стоимостью до 10 000 рублей с чек-листом и сравнительной таблицей.',
    'https://www.formylavolos.ru/images/woman-giving-herself-scalp-massageу.webp',
    1
);
const article2 = insertArticle.run (
    'Термозащита: принцип действия и необходимость использования',
    'Разбираем состав термозащитных средств, принцип их действия и критерии выбора для разных типов волос.',
    'https://www.formylavolos.ru/images/high-angle-woman-using-dry-shampoo-home.webp',
    1
);
const article3 = insertArticle.run (
    'Профессиональная косметика vs масс-маркет',
    'Сравниваем состав, эффективность и стоимость профессиональных средств и косметики из масс-маркета.',
    'https://www.formylavolos.ru/images/flat-lay-zero-waste-arrangement.webp',
    1
);
const article4 = insertArticle.run (
    'Уход за окрашенными волосами: как сохранить цвет',
    'Полный гид по уходу за окрашенными волосами: как сохранить цвет ярким, а волосы — здоровыми. Разбор шампуней, масок, тонирующих средств и правил мытья.',
    'https://www.formylavolos.ru/images/woman-with-hair-care-product%20(1).webp',
    1
);
const article5 = insertArticle.run (
    'Уход за тонкими волосами: как создать объём без утяжеления',
    'Особенности ухода за тоникими волосами: выбор шампуней и масок, применение сухого шампуня, техника сушки и укладки для достижения визуального объёма без утяжеления структуры волос.',
    'https://www.formylavolos.ru/images/blonde-woman-blue-shirt-posing.webp',
    1
);

console.log(`Создано 5 статей`);

const insertTag= db.prepare(`
    INSERT INTO tags (name, articleId, userId) 
    VALUES (?, ?, ?)
`);

insertTag.run('прочитано', article1.lastInsertRowid, 1);
insertTag.run('прочитано', article2.lastInsertRowid, 2);
insertTag.run('буду читать', article3.lastInsertRowid, 2);
insertTag.run('прочитано', article4.lastInsertRowid, 1);
insertTag.run('буду читать', article5.lastInsertRowid, 2);

console.log(`Создано 5 тегов`);

console.log (`\n База данных успешно заполнена`);
console.log (`Создано:`);
console.log (` - 2 пользователя`);
console.log (` - 5 статей`);
console.log (` - 5 тегов`);