/* Implement the contract in task/brief.md. Keep this file independent of the UI. */
(function (root) {
  'use strict'
  const maps = typeof module !== 'undefined' && module.exports ? require('./maps.js') : root.PrismMaps
  function start(h = 1) {
    if (h !== 1 && h !== 2) throw new RangeError('Level must be 1 or 2')
    const level = maps.levels[h]
    // TODO Return a new game state for this level.
    throw new Error('Implement start for ' + level.name)
  }
  function act(s, key) {
    // TODO Validate one upper-case key and apply it immediately.
    throw new Error('Implement act')
  }
  function tick(s) {
    // TODO Advance the model one logical step.
    throw new Error('Implement tick')
  }
  const api = {start, act, tick}
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.PrismRules = api
})(globalThis)
