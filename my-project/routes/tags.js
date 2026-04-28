const express = require('express');
const db = require('../db/database');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
    const tags = db.prepare('SELECT * FROM tags ORDER BY createdAt DESC').all();
    res.json(tags);
});

router.get('/:id', (req, res) => {
    const tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(req.params.id);
    
    if (!tag) {
        return res.status(404).json({ error: 'Тег не найден' });
    }
    
    res.json(tag);
});

router.get('/user/:userId', (req, res) => {
    const tags = db.prepare(`
        SELECT tags.*, articles.title as articleTitle 
        FROM tags
        LEFT JOIN articles ON tags.articleId = articles.id
        WHERE tags.userId = ?
        ORDER BY tags.createdAt DESC
    `).all(req.params.userId);
    
    res.json(tags);
});

router.post('/', auth, (req, res) => {
    const { name, articleId } = req.body;
    
    if (!name || !articleId) {
        return res.status(400).json({ error: 'Название тега и ID статьи обязательны' });
    }
    
    const article = db.prepare('SELECT * FROM articles WHERE id = ?').get(articleId);
    
    if (!article) {
        return res.status(404).json({ error: 'Статья не найдена' });
    }
    
    const result = db.prepare(`
        INSERT INTO tags (name, articleId, userId) VALUES (?, ?, ?)
    `).run(name, articleId, req.user.id);
    
    const newTag = db.prepare('SELECT * FROM tags WHERE id = ?').get(result.lastInsertRowid);
    
    res.status(201).json(newTag);
});

router.delete('/:id', auth, (req, res) => {
    const tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(req.params.id);
    
    if (!tag) {
        return res.status(404).json({ error: 'Тег не найден' });
    }
    
    if (tag.userId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Нельзя удалить чужой тег' });
    }
    
    db.prepare('DELETE FROM tags WHERE id = ?').run(req.params.id);
    
    res.json({ message: 'Тег удалён' });
});

module.exports = router;