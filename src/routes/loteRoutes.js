import express from 'express';
import { ingresarLote, getAlertasVencimiento } from '../controllers/loteController.js';

const router = express.Router();

// Ruta para alertas de vencimiento (¡Ojo! Va arriba para que no se confunda con un ID)
router.get('/alertas-vencimiento', getAlertasVencimiento);

// Ruta para ingresar un nuevo lote al inventario
router.post('/', ingresarLote);

export default router;