import fs from 'fs/promises';
import path from 'path';
import { initDatabase } from './mockDb.js';

export default async () => {
    try {
        await initDatabase();
        
        // Cargar datos semilla si están vacíos
        const dbPath = path.resolve('db_data');
        const insumosFile = path.join(dbPath, 'insumos.json');
        const lotesFile = path.join(dbPath, 'lotes.json');
        const movimientosFile = path.join(dbPath, 'movimientos.json');
        
        const insumosContent = await fs.readFile(insumosFile, 'utf-8');
        const insumosList = JSON.parse(insumosContent || '[]');
        
        if (insumosList.length === 0) {
            console.log('[Seed] Insertando datos de prueba iniciales...');
            
            // Insumos
            const seedInsumos = [
                {
                    _id: 'i1',
                    codigoInstitucional: 'INS-PM500',
                    nombreComercial: 'Paracetamol 500mg (Tempra)',
                    nombreGenerico: 'Paracetamol',
                    categoria: 'Medicamento',
                    presentacion: 'Caja x 20 tabletas',
                    stockActual: 230,
                    stockMinimo: 50,
                    ubicacion: 'Estante A-4, Farmacia Central',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'i2',
                    codigoInstitucional: 'INS-GLM',
                    nombreComercial: 'Guantes de Látex Talla M',
                    nombreGenerico: 'Guantes de Látex',
                    categoria: 'EPP',
                    presentacion: 'Caja x 100 unidades',
                    stockActual: 150,
                    stockMinimo: 100,
                    ubicacion: 'Estante E-1, Depósito General',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'i3',
                    codigoInstitucional: 'INS-JER5',
                    nombreComercial: 'Jeringa Descartable 5ml',
                    nombreGenerico: 'Jeringa 5ml',
                    categoria: 'Quirúrgico',
                    presentacion: 'Caja x 100 unidades',
                    stockActual: 800,
                    stockMinimo: 200,
                    ubicacion: 'Estante Q-2, Quirófano A',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'i4',
                    codigoInstitucional: 'INS-TBE',
                    nombreComercial: 'Tubo de Ensayo Vacutainer EDTA 4ml',
                    nombreGenerico: 'Tubo de Ensayo EDTA',
                    categoria: 'Laboratorio',
                    presentacion: 'Gradilla x 100 tubos',
                    stockActual: 40,
                    stockMinimo: 50, // Stock crítico
                    ubicacion: 'Estante L-1, Laboratorio Clínico',
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ];
            
            // Lotes
            const hoy = new Date();
            const vencimientoProximo = new Date();
            vencimientoProximo.setDate(hoy.getDate() + 45); // Vence en 45 días (crítico)
            
            const vencimientoMedio = new Date();
            vencimientoMedio.setDate(hoy.getDate() + 180); // Vence en 180 días
            
            const vencimientoLejano = new Date();
            vencimientoLejano.setDate(hoy.getDate() + 500); // Vence en 500 días

            const seedLotes = [
                {
                    _id: 'l1',
                    insumoId: 'i1',
                    numeroLote: 'P-2026A',
                    fechaFabricacion: new Date('2026-01-01').toISOString(),
                    fechaVencimiento: vencimientoProximo.toISOString(),
                    cantidadInicial: 100,
                    cantidadActual: 30,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'l2',
                    insumoId: 'i1',
                    numeroLote: 'P-2026B',
                    fechaFabricacion: new Date('2026-03-01').toISOString(),
                    fechaVencimiento: vencimientoLejano.toISOString(),
                    cantidadInicial: 200,
                    cantidadActual: 200,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'l3',
                    insumoId: 'i2',
                    numeroLote: 'GL-2026A',
                    fechaFabricacion: new Date('2026-02-15').toISOString(),
                    fechaVencimiento: vencimientoProximo.toISOString(), // Vence pronto
                    cantidadInicial: 500,
                    cantidadActual: 150,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'l4',
                    insumoId: 'i3',
                    numeroLote: 'JER-001',
                    fechaFabricacion: new Date('2026-01-10').toISOString(),
                    fechaVencimiento: vencimientoMedio.toISOString(),
                    cantidadInicial: 1000,
                    cantidadActual: 800,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'l5',
                    insumoId: 'i4',
                    numeroLote: 'TBE-X10',
                    fechaFabricacion: new Date('2026-01-10').toISOString(),
                    fechaVencimiento: vencimientoLejano.toISOString(),
                    cantidadInicial: 40,
                    cantidadActual: 40,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ];

            // Movimientos
            const seedMovimientos = [
                {
                    _id: 'm1',
                    insumoId: 'i1',
                    tipo: 'Entrada por proveedor',
                    cantidad: 100,
                    destinoOrigen: 'Proveedor FarmaCorp',
                    fecha: new Date('2026-01-02').toISOString(),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'm2',
                    insumoId: 'i1',
                    tipo: 'Entrada por proveedor',
                    cantidad: 200,
                    destinoOrigen: 'Proveedor FarmaCorp',
                    fecha: new Date('2026-03-02').toISOString(),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'm3',
                    insumoId: 'i1',
                    tipo: 'Salida a departamento',
                    cantidad: 70,
                    destinoOrigen: 'Pediatría - Piso 2',
                    fecha: new Date('2026-03-10').toISOString(),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'm4',
                    insumoId: 'i2',
                    tipo: 'Entrada por proveedor',
                    cantidad: 500,
                    destinoOrigen: 'Distribuidora Médica S.A.',
                    fecha: new Date('2026-02-16').toISOString(),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                },
                {
                    _id: 'm5',
                    insumoId: 'i2',
                    tipo: 'Salida a departamento',
                    cantidad: 350,
                    destinoOrigen: 'Urgencias',
                    fecha: new Date('2026-03-01').toISOString(),
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
            ];

            await fs.writeFile(insumosFile, JSON.stringify(seedInsumos, null, 2), 'utf-8');
            await fs.writeFile(lotesFile, JSON.stringify(seedLotes, null, 2), 'utf-8');
            await fs.writeFile(movimientosFile, JSON.stringify(seedMovimientos, null, 2), 'utf-8');
            console.log('[Seed] Datos semilla insertados correctamente.');
        } else {
            console.log('[Database] Usando datos existentes de los archivos JSON.');
        }
        
    } catch (error) {
        console.error(`[Error] Error al inicializar base de datos: ${error.message}`);
    }
};