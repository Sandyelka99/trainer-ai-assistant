const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const memberRoutes = require('./routes/memberRoutes');
const trainerProfileRoutes = require('./routes/trainerProfileRoutes');
const aiProfilingRoutes = require('./routes/aiProfilingRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const aiProgressRoutes = require('./routes/aiProgressRoutes');
const { FRONTEND_URL } = require('./config/env');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(cors({ origin: FRONTEND_URL }));

app.use('/api/auth', authRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/trainer/profile', trainerProfileRoutes);
app.use('/api/members', aiProfilingRoutes);
app.use('/api/members', aiProgressRoutes);
app.use('/api/members', sessionRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use(errorHandler);

module.exports = app;
