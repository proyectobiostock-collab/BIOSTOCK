import Movimiento from '../models/Movimiento.js';
import Lote from '../models/Lote.js';
import Insumo from '../models/Insumo.js';

// Registrar la salida de material médico usando el método FIFO
export const registrarSalida = async (req, res, next) => {
  try {
    const { insumoId, cantidad, destinoOrigen } = req.body;
    const insumo = await Insumo.findById(insumoId);

    // Validar si el insumo existe y si el hospital tiene suficiente stock general
    if (!insumo || insumo.stockActual < cantidad) {
      return res.status(400).json({ 
        success: false, 
        message: 'No hay suficiente stock general en el inventario para cubrir esta salida' 
      });
    }

    // Buscar lotes disponibles ordenados por fecha de vencimiento (la más antigua primero)
    const lotes = await Lote.find({ insumoId, cantidadActual: { $gt: 0 } }).sort({ fechaVencimiento: 1 });
    
    let cantidadPorRestar = cantidad;

    // Algoritmo FIFO: va consumiendo de los lotes más viejos uno por uno
    for (let lote of lotes) {
      if (cantidadPorRestar <= 0) break;

      if (lote.cantidadActual >= cantidadPorRestar) {
        lote.cantidadActual -= cantidadPorRestar;
        cantidadPorRestar = 0;
      } else {
        cantidadPorRestar -= lote.cantidadActual;
        lote.cantidadActual = 0;
      }
      await lote.save();
    }

    // Restar la cantidad del stock general del insumo
    insumo.stockActual -= cantidad;
    await insumo.save();

    // Registrar el movimiento en el historial
    const nuevoMovimiento = await Movimiento.create({ 
      insumoId, 
      tipo: 'Salida a departamento', 
      cantidad, 
      destinoOrigen 
    });

    res.status(201).json({ 
      success: true, 
      message: 'Salida registrada con éxito aplicando el método FIFO', 
      data: nuevoMovimiento 
    });
  } catch (error) { 
    next(error); 
  }
};

// Obtener el historial completo de movimientos (entradas y salidas)
export const getMovimientos = async (req, res, next) => {
  try {
    const movimientos = await Movimiento.find().populate('insumoId', 'nombreComercial nombreGenerico').sort({ fecha: -1 });
    res.status(200).json({ success: true, count: movimientos.length, data: movimientos });
  } catch (error) {
    next(error);
  }
};