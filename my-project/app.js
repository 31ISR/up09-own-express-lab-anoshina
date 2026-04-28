require('dotenv').config();

const express = require("express");
const authRoutes = require('./routes/auth');
const tagRoutes = require('./routes/tags');
const articlesRoutes = require('./routes/articles');

const app = express();
const PORT = 3000;

app.use(express.json());

app.use("/auth", authRoutes);
app.use("/tags", tagRoutes);
app.use("/articles", articlesRoutes);

app.get("/", (req, res) => {
    res.json({ message: "Сервер работает" });
});

app.use ((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
});  

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});