import { createMockModel } from '../mockDb.js';

// Schema original para referencia
/*
const movimientoSchema = new mongoose.Schema({
  insumoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Insumo', required: true },
  tipo: { 
    type: String, 
    required: true, 
    enum: ['Entrada por proveedor', 'Salida a departamento', 'Merma por vencimiento', 'Ajuste manual'] 
  },
  cantidad: { type: Number, required: true, min: 1 },
  destinoOrigen: { type: String, required: true },
  fecha: { type: Date, default: Date.now }
}, { timestamps: true });
*/

export default createMockModel('movimientos.json', 'Movimiento');