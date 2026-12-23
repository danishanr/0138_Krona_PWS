const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const bloodPressureRoutes = require('./routes/bloodPressureRoutes');
const symptomRoutes = require('./routes/symptomRoutes');
const doctorVisitRoutes = require('./routes/doctorVisitRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const lifestyleRoutes = require('./routes/lifestyleRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Krona API berjalan',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/blood-pressures', bloodPressureRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/doctor-visits', doctorVisitRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/lifestyles', lifestyleRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
});

app.use(errorHandler);

module.exports = app;