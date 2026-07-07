import express from 'express';
import { createInsumo, getInsumos, getInsumoById } from '../controllers/insumoController.js';

const router = express.Router();

// Rutas para /api/v1/insumos
router.route('/')
  .post(createInsumo)
  .get(getInsumos);

router.route('/:id')
  .get(getInsumoById);

export default router;