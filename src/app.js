import express from 'express';
import dotenv from 'dotenv';
import conectarDB from './database.js';

// Importar las rutas que creaste
import insumoRoutes from './routes/insumoRoutes.js';
import loteRoutes from './routes/loteRoutes.js';
import movimientoRoutes from './routes/movimientoRoutes.js';

// Configurar variables de entorno
dotenv.config();

// Conectar a la base de datos de MongoDB
conectarDB();

const app = express();

// Middleware para poder leer datos en formato JSON en las peticiones
app.use(express.json());

// Servir archivos estáticos del frontend desde src/public
app.use(express.static('src/public'));

// Vincular las rutas a sus respectivas URLs de la API
app.use('/api/v1/insumos', insumoRoutes);
app.use('/api/v1/lotes', loteRoutes);
app.use('/api/v1/movimientos', movimientoRoutes);

// Middleware para manejo de errores global (si algo falla, la API no se cae)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor'
  });
});

// Definir el puerto y encender el servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor hospitalario corriendo en el puerto ${PORT}`);
});

export default app;