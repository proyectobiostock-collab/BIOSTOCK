import Lote from '../models/Lote.js';
import Insumo from '../models/Insumo.js';
import Movimiento from '../models/Movimiento.js';

// Registrar la entrada de un nuevo lote
export const ingresarLote = async (req, res, next) => {
  try {
    const { insumoId, numeroLote, fechaFabricacion, fechaVencimiento, cantidadInicial } = req.body;
    
    const nuevoLote = await Lote.create({
      insumoId, numeroLote, fechaFabricacion, fechaVencimiento,
      cantidadInicial, cantidadActual: cantidadInicial
    });

    // Sumar automáticamente al stock general del insumo
    await Insumo.findByIdAndUpdate(insumoId, { $inc: { stockActual: cantidadInicial } });

    // Registrar el movimiento en el historial
    await Movimiento.create({
      insumoId,
      tipo: 'Entrada por proveedor',
      cantidad: cantidadInicial,
      destinoOrigen: `Ingreso Lote: ${numeroLote}`
    });

    res.status(201).json({ success: true, message: 'Lote ingresado, stock y movimientos actualizados', data: nuevoLote });
  } catch (error) { next(error); }
};

// Alerta de lotes que vencen en los próximos 90 días
export const getAlertasVencimiento = async (req, res, next) => {
  try {
    const hoy = new Date();
    const dentroDe90Dias = new Date();
    dentroDe90Dias.setDate(hoy.getDate() + 90);

    const lotesCriticos = await Lote.find({
      fechaVencimiento: { $gte: hoy, $lte: dentroDe90Dias },
      cantidadActual: { $gt: 0 }
    }).populate('insumoId', 'nombreComercial nombreGenerico');

    res.status(200).json({ success: true, count: lotesCriticos.length, data: lotesCriticos });
  } catch (error) { next(error); }
};