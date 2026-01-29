/**
 * Storage Service
 * Handles all localStorage operations for saving designs and preferences
 */

const STORAGE_KEYS = {
  DESIGNS: 'qr-it-designs',
  PREFERENCES: 'qr-it-preferences',
  RECENT: 'qr-it-recent',
  HISTORY: 'qr-it-history',
};

/**
 * Generic storage operations
 */
function getItem(key) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return null;
  }
}

function setItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing to localStorage (${key}):`, error);
    return false;
  }
}

function removeItem(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing from localStorage (${key}):`, error);
    return false;
  }
}

/**
 * Saved Designs Operations
 */
export function getSavedDesigns() {
  return getItem(STORAGE_KEYS.DESIGNS) || [];
}

export function saveDesign(design) {
  const designs = getSavedDesigns();
  const newDesign = {
    ...design,
    id: design.id || crypto.randomUUID(),
    createdAt: design.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  designs.unshift(newDesign);
  setItem(STORAGE_KEYS.DESIGNS, designs);
  return newDesign;
}

export function updateDesign(id, updates) {
  const designs = getSavedDesigns();
  const index = designs.findIndex(d => d.id === id);
  
  if (index !== -1) {
    designs[index] = {
      ...designs[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    setItem(STORAGE_KEYS.DESIGNS, designs);
    return designs[index];
  }
  
  return null;
}

export function deleteDesign(id) {
  const designs = getSavedDesigns();
  const filtered = designs.filter(d => d.id !== id);
  setItem(STORAGE_KEYS.DESIGNS, filtered);
  return true;
}

export function getDesignById(id) {
  const designs = getSavedDesigns();
  return designs.find(d => d.id === id) || null;
}

/**
 * User Preferences Operations
 */
export function getPreferences() {
  return getItem(STORAGE_KEYS.PREFERENCES) || {
    theme: 'light',
    defaultErrorCorrection: 'Q',
    defaultSize: 300,
    showGrid: true,
    autoSave: false,
  };
}

export function updatePreferences(updates) {
  const prefs = getPreferences();
  const updated = { ...prefs, ...updates };
  setItem(STORAGE_KEYS.PREFERENCES, updated);
  return updated;
}

/**
 * Recent Items (for quick access)
 */
export function getRecentItems(limit = 5) {
  const items = getItem(STORAGE_KEYS.RECENT) || [];
  return items.slice(0, limit);
}

export function addRecentItem(item) {
  let items = getItem(STORAGE_KEYS.RECENT) || [];
  
  // Remove if already exists (will be re-added at front)
  items = items.filter(i => i.data !== item.data);
  
  items.unshift({
    ...item,
    accessedAt: new Date().toISOString(),
  });
  
  // Keep only last 10 items
  items = items.slice(0, 10);
  setItem(STORAGE_KEYS.RECENT, items);
  return items;
}

/**
 * Generation History (for analytics/undo)
 */
export function getHistory(limit = 50) {
  const history = getItem(STORAGE_KEYS.HISTORY) || [];
  return limit ? history.slice(0, limit) : history;
}

export function addToHistory(entry) {
  const history = getHistory(null);
  
  history.unshift({
    ...entry,
    timestamp: new Date().toISOString(),
  });
  
  // Keep only last 100 entries
  setItem(STORAGE_KEYS.HISTORY, history.slice(0, 100));
}

export function clearHistory() {
  setItem(STORAGE_KEYS.HISTORY, []);
}

/**
 * Clear all stored data
 */
export function clearAllData() {
  Object.values(STORAGE_KEYS).forEach(key => removeItem(key));
}

/**
 * Export all data (for backup)
 */
export function exportAllData() {
  const data = {};
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    data[name] = getItem(key);
  });
  return data;
}

/**
 * Import data (from backup)
 */
export function importData(data) {
  try {
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      if (data[name]) {
        setItem(key, data[name]);
      }
    });
    return true;
  } catch (error) {
    console.error('Error importing data:', error);
    return false;
  }
}

export default {
  getSavedDesigns,
  saveDesign,
  updateDesign,
  deleteDesign,
  getDesignById,
  getPreferences,
  updatePreferences,
  getRecentItems,
  addRecentItem,
  getHistory,
  addToHistory,
  clearHistory,
  clearAllData,
  exportAllData,
  importData,
};
