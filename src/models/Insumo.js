import { createMockModel } from '../mockDb.js';

// Schema original para referencia
/*
const insumoSchema = new mongoose.Schema({
  codigoInstitucional: { type: String, required: true, unique: true },
  nombreComercial: { type: String, required: true },
  nombreGenerico: { type: String, required: true },
  categoria: { 
    type: String, 
    required: true, 
    enum: ['Medicamento', 'Quirúrgico', 'EPP', 'Laboratorio'] 
  },
  presentacion: { type: String, required: true },
  stockActual: { type: Number, min: 0, default: 0 },
  stockMinimo: { type: Number, min: 0, required: true },
  ubicacion: { type: String, required: true }
}, { timestamps: true });
*/

export default createMockModel('insumos.json', 'Insumo');