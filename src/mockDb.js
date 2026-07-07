import fs from 'fs/promises';
import path from 'path';

const DB_DIR = path.resolve('db_data');

// Helper to ensure the database directory and files exist
async function initDbFile(filename, defaultData = []) {
  try {
    await fs.mkdir(DB_DIR, { recursive: true });
    const filepath = path.join(DB_DIR, filename);
    try {
      await fs.access(filepath);
    } catch {
      await fs.writeFile(filepath, JSON.stringify(defaultData, null, 2), 'utf-8');
    }
  } catch (error) {
    console.error(`Error initializing DB file ${filename}:`, error);
  }
}

export async function initDatabase() {
  await initDbFile('insumos.json', []);
  await initDbFile('lotes.json', []);
  await initDbFile('movimientos.json', []);
  console.log('[MockDB] Capa de base de datos JSON inicializada correctamente.');
}

async function readData(filename) {
  const filepath = path.join(DB_DIR, filename);
  try {
    const content = await fs.readFile(filepath, 'utf-8');
    return JSON.parse(content || '[]');
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return [];
  }
}

async function writeData(filename, data) {
  const filepath = path.join(DB_DIR, filename);
  try {
    await fs.writeFile(filepath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error(`Error writing ${filename}:`, error);
  }
}

// Custom Query class to support Mongoose chaining (.sort, .populate, await)
class MockQuery {
  constructor(filename, filterFn) {
    this.filename = filename;
    this.filterFn = filterFn;
    this.sortObj = null;
    this.populatePath = null;
    this.populateSelect = null;
  }

  sort(sortObj) {
    this.sortObj = sortObj;
    return this;
  }

  populate(pathStr, selectStr) {
    this.populatePath = pathStr;
    this.populateSelect = selectStr;
    return this;
  }

  async execute() {
    let items = await readData(this.filename);
    
    // Apply filters
    if (this.filterFn) {
      items = items.filter(this.filterFn);
    }

    // Apply sorting
    if (this.sortObj) {
      const keys = Object.keys(this.sortObj);
      if (keys.length > 0) {
        const key = keys[0];
        const direction = this.sortObj[key]; // 1 or -1
        items.sort((a, b) => {
          let valA = a[key];
          let valB = b[key];
          
          // Convert date strings to timestamps if sorting by date
          if (key.toLowerCase().includes('fecha')) {
            valA = new Date(valA).getTime();
            valB = new Date(valB).getTime();
          }

          if (valA < valB) return -1 * direction;
          if (valA > valB) return 1 * direction;
          return 0;
        });
      }
    }

    // Apply population
    if (this.populatePath) {
      // In our code, we populate 'insumoId' with fields from Insumo
      const insumos = await readData('insumos.json');
      const insumoMap = new Map(insumos.map(i => [i._id, i]));
      
      items = items.map(item => {
        const copy = { ...item };
        const insumoId = copy[this.populatePath];
        if (insumoId) {
          const insumoDoc = insumoMap.get(insumoId);
          if (insumoDoc) {
            if (this.populateSelect) {
              const fields = this.populateSelect.split(' ');
              const selectedInsumo = {};
              fields.forEach(f => {
                selectedInsumo[f] = insumoDoc[f];
              });
              selectedInsumo._id = insumoDoc._id;
              copy[this.populatePath] = selectedInsumo;
            } else {
              copy[this.populatePath] = insumoDoc;
            }
          }
        }
        return copy;
      });
    }

    // Return as model instances
    const ModelClass = modelRegistry[this.filename];
    return items.map(item => new ModelClass(item));
  }

  // Make it thenable so it can be awaited directly
  then(onResolve, onReject) {
    return this.execute().then(onResolve, onReject);
  }
}

// Registry to instantiate correct models during query execution
const modelRegistry = {};

export function createMockModel(filename, modelName) {
  class Model {
    constructor(data) {
      Object.assign(this, data);
      if (!this._id) {
        this._id = Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
      }
      if (!this.createdAt) this.createdAt = new Date().toISOString();
      if (!this.updatedAt) this.updatedAt = new Date().toISOString();
    }

    async save() {
      const items = await readData(filename);
      const index = items.findIndex(item => item._id === this._id);
      
      this.updatedAt = new Date().toISOString();
      const plainData = JSON.parse(JSON.stringify(this));

      if (index !== -1) {
        items[index] = plainData;
      } else {
        items.push(plainData);
      }
      await writeData(filename, items);
      return this;
    }

    static async create(data) {
      const instance = new Model(data);
      await instance.save();
      return instance;
    }

    static find(query = {}) {
      const filterFn = (item) => {
        // Evaluate query criteria
        for (const key of Object.keys(query)) {
          if (key === '$or') {
            // Check if any of the $or conditions match
            const conditions = query.$or;
            const matchesOr = conditions.some(cond => {
              const condKeys = Object.keys(cond);
              return condKeys.every(k => {
                const val = item[k];
                const criterion = cond[k];
                if (criterion && typeof criterion === 'object' && criterion.$regex) {
                  const reg = new RegExp(criterion.$regex, criterion.$options || '');
                  return reg.test(val);
                }
                return val === criterion;
              });
            });
            if (!matchesOr) return false;
          } else if (key === '$expr') {
            // Handle specific case: { $lte: ['$stockActual', '$stockMinimo'] }
            const expr = query.$expr;
            if (expr.$lte && Array.isArray(expr.$lte)) {
              const field1 = expr.$lte[0].replace('$', '');
              const field2 = expr.$lte[1].replace('$', '');
              if (!(item[field1] <= item[field2])) return false;
            }
          } else {
            const criterion = query[key];
            const val = item[key];
            
            if (criterion && typeof criterion === 'object') {
              // Handle operators like $gt, $gte, $lt, $lte
              if ('$gt' in criterion && !(val > criterion.$gt)) return false;
              if ('$gte' in criterion) {
                const valCompare = val instanceof Date ? val : new Date(val);
                const critCompare = criterion.$gte instanceof Date ? criterion.$gte : new Date(criterion.$gte);
                if (!(valCompare >= critCompare)) return false;
              }
              if ('$lte' in criterion) {
                const valCompare = val instanceof Date ? val : new Date(val);
                const critCompare = criterion.$lte instanceof Date ? criterion.$lte : new Date(criterion.$lte);
                if (!(valCompare <= critCompare)) return false;
              }
              if ('$lt' in criterion && !(val < criterion.$lt)) return false;
            } else {
              // Direct match
              if (val !== criterion) return false;
            }
          }
        }
        return true;
      };

      return new MockQuery(filename, filterFn);
    }

    static async findById(id) {
      const items = await readData(filename);
      const found = items.find(item => item._id === id);
      return found ? new Model(found) : null;
    }

    static async findByIdAndUpdate(id, update) {
      const items = await readData(filename);
      const index = items.findIndex(item => item._id === id);
      if (index === -1) return null;

      const item = items[index];
      
      // Handle Mongoose $inc or direct properties
      if (update.$inc) {
        for (const incKey of Object.keys(update.$inc)) {
          item[incKey] = (item[incKey] || 0) + update.$inc[incKey];
        }
      }
      
      // Apply other direct properties from update
      for (const key of Object.keys(update)) {
        if (key !== '$inc' && key !== '$set') {
          item[key] = update[key];
        } else if (key === '$set') {
          Object.assign(item, update.$set);
        }
      }

      item.updatedAt = new Date().toISOString();
      items[index] = item;
      await writeData(filename, items);
      return new Model(item);
    }
  }

  modelRegistry[filename] = Model;
  return Model;
}
