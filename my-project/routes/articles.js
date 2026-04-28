const express = require('express');
const db = require('../db/database');
const auth = require('../middleware/auth');

const router = express.Router();

// все статьи
router.get('/', (req, res) => {
    const articles = db.prepare(`
        SELECT articles.*, users.username as author 
        FROM articles
        LEFT JOIN users ON articles.createdBy = users.id
        ORDER BY articles.createdAt DESC
    `).all();
    res.json(articles);
});

//1 статья
router.get('/:id', (req, res) => {
    const article = db.prepare(`
        SELECT articles.*, users.username as author 
        FROM articles
        LEFT JOIN users ON articles.createdBy = users.id
        WHERE articles.id = ?
    `).get(req.params.id);
    
    if (!article) {
        return res.status(404).json({ error: 'Статья не найдена' });
    }
    
    res.json(article);
});

// добаляем статейки
router.post('/', auth, (req, res) => {
    const { title, description, imageUrl } = req.body;
    
    if (!title || !description) {
        return res.status(400).json({ error: 'Заполните заголовок и описание' });
    }
    
    const result = db.prepare(`
        INSERT INTO articles (title, description, imageUrl, createdBy) 
        VALUES (?, ?, ?, ?)
    `).run(title, description, imageUrl, req.user.id);
    
    const newArticle = db.prepare(`
        SELECT articles.*, users.username as author 
        FROM articles
        LEFT JOIN users ON articles.createdBy = users.id
        WHERE articles.id = ?
    `).get(result.lastInsertRowid);
    
    res.status(201).json(newArticle);
});

// меняем
router.put('/:id', auth, (req, res) => {
    const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(req.params.id);
    
    if (!article) {
        return res.status(404).json({ error: 'Статья не найдена' });
    }
    
    if (article.createdBy !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Нельзя редактировать чужую статью' });
    }
    
    const { title, description, imageUrl } = req.body;
    
    const newTitle = title !== undefined ? title : article.title;
    const newDescription = description !== undefined ? description : article.description;
    const newImageUrl = imageUrl !== undefined ? imageUrl : article.imageUrl;
    
    db.prepare(`
        UPDATE articles SET title = ?, description = ?, imageUrl = ? WHERE id = ?
    `).run(newTitle, newDescription, newImageUrl, req.params.id);
    
    const updatedArticle = db.prepare(`
        SELECT articles.*, users.username as author 
        FROM articles
        LEFT JOIN users ON articles.createdBy = users.id
        WHERE articles.id = ?
    `).get(req.params.id);
    
    res.json(updatedArticle);
});

// покапока
router.delete('/:id', auth, (req, res) => {
    const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(req.params.id);
    
    if (!article) {
        return res.status(404).json({ error: 'Статья не найдена' });
    }
    
    if (article.createdBy !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Нельзя удалить чужую статью' });
    }
    
    db.prepare('DELETE FROM articles WHERE id = ?').run(req.params.id);
    
    res.json({ message: 'Статья удалена' });
});

module.exports = router;