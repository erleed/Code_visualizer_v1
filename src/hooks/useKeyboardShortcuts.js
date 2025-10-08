import { useEffect } from 'react';

/**
 * Custom hook for handling keyboard shortcuts
 * @param {Object} shortcuts - Object mapping key combinations to callback functions
 * @example
 * useKeyboardShortcuts({
 *   'ctrl+s': handleSave,
 *   'ctrl+f': handleSearch,
 *   'ctrl+e': handleExport
 * });
 */
function useKeyboardShortcuts(shortcuts) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Build key combination string
      const modifiers = [];
      if (event.ctrlKey || event.metaKey) modifiers.push('ctrl');
      if (event.altKey) modifiers.push('alt');
      if (event.shiftKey) modifiers.push('shift');

      // Normalize key name
      let key = event.key.toLowerCase();
      if (key === 'control') key = 'ctrl';
      if (key === 'meta') return; // Ignore lone meta key

      // Build combination (e.g., "ctrl+s", "ctrl+shift+e")
      const combination = modifiers.length > 0
        ? [...modifiers, key].join('+')
        : key;

      // Check if this combination has a handler
      if (shortcuts[combination]) {
        event.preventDefault();
        shortcuts[combination](event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcuts]);
}

export default useKeyboardShortcuts;
