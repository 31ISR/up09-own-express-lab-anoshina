const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');

const router = express.Router();
const SECRET = process.env.JWT_SECRET || 'my-secret-key';

router.post('/register', (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Заполни все поля' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    try {
        const result = db.prepare(`
            INSERT INTO users (username, email, password, role) 
            VALUES (?, ?, ?, ?)
        `).run(username, email, hashedPassword, 'user');

        const newUser = db.prepare(`
            SELECT id, username, email, role, createdAt FROM users WHERE id = ?
        `).get(result.lastInsertRowid);

        res.status(201).json(newUser);
    } catch (error) {
        res.status(400).json({ error: 'Пользователь уже существует' });
    }
});

router.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Заполни все поля' });
    }

    const user = db.prepare(`
        SELECT * FROM users WHERE username = ? OR email = ?
    `).get(username, username);

    if (!user) {
        return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const isCorrect = bcrypt.compareSync(password, user.password);
    if (!isCorrect) {
        return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const { password: userPassword, ...userWithoutPassword } = user;
    const token = jwt.sign(userWithoutPassword, SECRET, { expiresIn: '24h' });

    res.json({ token, user: userWithoutPassword });
});

module.exports = router;