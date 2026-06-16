const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const memberRoutes = require('./routes/memberRoutes');
const aiProfilingRoutes = require('./routes/aiProfilingRoutes');
const { FRONTEND_URL } = require('./config/env');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(cors({ origin: FRONTEND_URL }));

app.use('/api/auth', authRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/members', aiProfilingRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use(errorHandler);

module.exports = app;
