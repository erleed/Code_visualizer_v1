/**
 * Mapping of workflow field type prefixes to human-readable labels
 */
export const FIELD_TYPE_MAP = {
  stxt: 'Short Text Field',
  ltxt: 'Long Text Field',
  cal: 'Calendar',
  grd: 'Grid/Table',
  sec: 'Form Section'
}

/**
 * Mapping of workflow field type prefixes to emoji icons
 */
export const FIELD_TYPE_ICONS = {
  stxt: '📝',
  ltxt: '📄',
  cal: '📅',
  grd: '📊',
  sec: '📋'
}

/**
 * Get human-readable label for a field type prefix
 * @param {string} prefix - The field type prefix (e.g., 'stxt')
 * @returns {string} The label or the prefix itself if not found
 */
export function getFieldTypeLabel(prefix) {
  return FIELD_TYPE_MAP[prefix] || prefix
}

/**
 * Get emoji icon for a field type prefix
 * @param {string} prefix - The field type prefix (e.g., 'stxt')
 * @returns {string} The emoji icon or a default icon if not found
 */
export function getFieldTypeIcon(prefix) {
  return FIELD_TYPE_ICONS[prefix] || '🔧'
}

/**
 * Extract field type prefix from an object name
 * @param {string} objectName - The object name (e.g., 'stxtFirstName')
 * @returns {string|null} The extracted prefix or null if no match
 */
export function extractFieldPrefix(objectName) {
  if (!objectName) return null

  // Extract lowercase letters at the start of the string
  const match = objectName.match(/^([a-z]+)/)
  return match ? match[1] : null
}
