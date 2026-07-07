import express from 'express';
import { registrarSalida, getMovimientos } from '../controllers/movimientoController.js';

const router = express.Router();

// Obtener historial de movimientos
router.get('/', getMovimientos);

// Ruta para registrar la salida de insumos médicos (FIFO)
router.post('/salida', registrarSalida);

export default router;