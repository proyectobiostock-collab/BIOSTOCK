import Insumo from '../models/Insumo.js';

/**
 * @desc    Crear un nuevo insumo médico/laboratorio
 * @route   POST /api/v1/insumos
 * @access  Público
 */
export const createInsumo = async (req, res, next) => {
  try {
    const {
      codigoInstitucional,
      nombreComercial,
      nombreGenerico,
      categoria,
      presentacion,
      stockMinimo,
      ubicacion
    } = req.body;

    const nuevoInsumo = await Insumo.create({
      codigoInstitucional,
      nombreComercial,
      nombreGenerico,
      categoria,
      presentacion,
      stockMinimo,
      ubicacion
    });

    res.status(201).json({
      success: true,
      message: 'Insumo creado correctamente',
      data: nuevoInsumo
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener lista de insumos con filtros opcionales (categoría, stock crítico, búsqueda)
 * @route   GET /api/v1/insumos
 * @access  Público
 */
export const getInsumos = async (req, res, next) => {
  try {
    const { categoria, stockCritico, buscar } = req.query;
    const query = {};

    // Filtro por categoría
    if (categoria) {
      query.categoria = categoria;
    }

    // Filtro de búsqueda (nombre comercial, genérico o código)
    if (buscar) {
      query.$or = [
        { nombreComercial: { $regex: buscar, $options: 'i' } },
        { nombreGenerico: { $regex: buscar, $options: 'i' } },
        { codigoInstitucional: { $regex: buscar, $options: 'i' } }
      ];
    }

    // Filtro por stock crítico (stockActual <= stockMinimo)
    if (stockCritico === 'true') {
      // Mongoose: $expr permite comparar campos del mismo documento
      query.$expr = { $lte: ['$stockActual', '$stockMinimo'] };
    }

    const insumos = await Insumo.find(query);

    res.status(200).json({
      success: true,
      count: insumos.length,
      data: insumos
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener un insumo por ID
 * @route   GET /api/v1/insumos/:id
 * @access  Público
 */
export const getInsumoById = async (req, res, next) => {
  try {
    const insumo = await Insumo.findById(req.params.id);

    if (!insumo) {
      return res.status(404).json({
        success: false,
        message: `Insumo no encontrado con el ID: ${req.params.id}`
      });
    }

    res.status(200).json({
      success: true,
      data: insumo
    });
  } catch (error) {
    next(error);
  }
};