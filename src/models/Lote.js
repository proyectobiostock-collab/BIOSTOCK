import { createMockModel } from '../mockDb.js';

// Schema original para referencia
/*
const loteSchema = new mongoose.Schema({
  insumoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Insumo', required: true },
  numeroLote: { type: String, required: true },
  fechaFabricacion: { type: Date, required: true },
  fechaVencimiento: { type: Date, required: true },
  cantidadInicial: { type: Number, required: true, min: 0 },
  cantidadActual: { type: Number, required: true, min: 0 }
}, { timestamps: true });
*/

export default createMockModel('lotes.json', 'Lote');