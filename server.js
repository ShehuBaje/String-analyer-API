require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const stringsRouter = require('./routes/stringsRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(express.json());

connectDB();

app.use('/strings', stringsRouter);

app.get('/', (req, res) => res.json({ message: 'String Analyzer Service is running' }));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));