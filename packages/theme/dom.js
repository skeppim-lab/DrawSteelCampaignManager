/**
 * Minimal DOM builder. Text always becomes text nodes: no code path parses HTML,
 * so imported or typed data can never run as markup or script.
 */
export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag)
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue
    if (key.startsWith('on')) element.addEventListener(key.slice(2), value)
    else if (key === 'class') element.className = value
    else if (key === 'value') element.value = value
    else element.setAttribute(key, value === true ? '' : value)
  }
  element.append(...children.flat(Infinity).filter(child => child !== null && child !== undefined && child !== false))
  // A <select> can only take its value once its options exist.
  if (tag === 'select' && 'value' in props) element.value = props.value
  return element
}

