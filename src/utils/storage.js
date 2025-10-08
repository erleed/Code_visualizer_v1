/**
 * localStorage utility module for persisting application state
 */

const STORAGE_KEYS = {
  CODE: 'codeVisualizer_code',
  LAYOUT: 'codeVisualizer_layout',
  PREFERENCES: 'codeVisualizer_preferences'
};

const DEFAULT_PREFERENCES = {
  theme: 'light',
  autoSave: true
};

/**
 * Check if localStorage is available
 */
function isStorageAvailable() {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Save code to localStorage
 * @param {string} code - Code to save
 */
export function saveCode(code) {
  if (!isStorageAvailable()) {
    console.warn('localStorage is not available');
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEYS.CODE, code);
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      console.error('localStorage quota exceeded');
    } else {
      console.error('Error saving code:', error);
    }
  }
}

/**
 * Load code from localStorage
 * @returns {string} Saved code or empty string
 */
export function loadCode() {
  if (!isStorageAvailable()) {
    return '';
  }

  try {
    return localStorage.getItem(STORAGE_KEYS.CODE) || '';
  } catch (error) {
    console.error('Error loading code:', error);
    return '';
  }
}

/**
 * Save React Flow node layout to localStorage
 * Only stores id and position to minimize storage
 * @param {Array} nodes - React Flow nodes array
 */
export function saveLayout(nodes) {
  if (!isStorageAvailable()) {
    console.warn('localStorage is not available');
    return;
  }

  try {
    // Store only id and position to minimize storage usage
    const minimalLayout = nodes.map(n => ({ id: n.id, position: n.position }));
    localStorage.setItem(STORAGE_KEYS.LAYOUT, JSON.stringify(minimalLayout));
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      console.error('localStorage quota exceeded');
    } else {
      console.error('Error saving layout:', error);
    }
  }
}

/**
 * Load React Flow node layout from localStorage
 * @returns {Array|null} Saved nodes array or null
 */
export function loadLayout() {
  if (!isStorageAvailable()) {
    return null;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEYS.LAYOUT);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error('Error loading layout:', error);
    return null;
  }
}

/**
 * Save user preferences to localStorage
 * @param {Object} prefs - User preferences object
 */
export function savePreferences(prefs) {
  if (!isStorageAvailable()) {
    console.warn('localStorage is not available');
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
  } catch (error) {
    if (error.name === 'QuotaExceededError') {
      console.error('localStorage quota exceeded');
    } else {
      console.error('Error saving preferences:', error);
    }
  }
}

/**
 * Load user preferences from localStorage
 * @returns {Object} User preferences with defaults
 */
export function loadPreferences() {
  if (!isStorageAvailable()) {
    return DEFAULT_PREFERENCES;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    return saved ? { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) } : DEFAULT_PREFERENCES;
  } catch (error) {
    console.error('Error loading preferences:', error);
    return DEFAULT_PREFERENCES;
  }
}

/**
 * Clear all saved data from localStorage
 */
export function clearStorage() {
  if (!isStorageAvailable()) {
    console.warn('localStorage is not available');
    return;
  }

  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
}
