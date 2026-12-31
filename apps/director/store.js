/** Campaign state with undo. Every change goes through update(). */
const UNDO_LIMIT = 30

/** save(campaign) may throw; onSaveError(error) is then called and the change stays in memory. */
export function createStore({ campaign, save, onSaveError }) {
  let state = campaign
  let history = []
  const listeners = new Set()

  const commit = next => {
    state = next
    try { save(state) } catch (error) { onSaveError(error) }
    listeners.forEach(listener => listener(state))
  }

  return {
    get state() { return state },
    get canUndo() { return history.length > 0 },
    subscribe(listener) { listeners.add(listener) },
    /** mutate(draft) receives a copy: a mutation that throws leaves the campaign untouched. */
    update(mutate) {
      const draft = structuredClone(state)
      mutate(draft)
      history = [...history, state].slice(-UNDO_LIMIT)
      commit(draft)
    },
    replace(next) {
      history = [...history, state].slice(-UNDO_LIMIT)
      commit(next)
    },
    undo() {
      if (history.length) commit(history.pop())
    },
    /** Adopt a state that is already saved elsewhere; earlier history no longer applies. */
    adopt(next) {
      state = next
      history = []
      listeners.forEach(listener => listener(state))
    },
  }
}
