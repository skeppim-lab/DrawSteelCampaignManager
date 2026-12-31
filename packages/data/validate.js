/**
 * Dependency-free validator for the JSON Schema subset used by this project:
 * type, const, enum, minLength, maxLength, pattern, minimum, maximum, items,
 * maxItems, uniqueItems, properties, required, additionalProperties.
 */
const typeOf = value => (value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value)

function matchesType(value, type) {
  if (type === 'integer') return Number.isInteger(value)
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value)
  return typeOf(value) === type
}

/** Returns a list of { path, message }; an empty list means the value is valid. */
export function validate(value, schema, path = '$') {
  const fail = message => [{ path, message }]
  if ('const' in schema && value !== schema.const) return fail(`must be ${JSON.stringify(schema.const)}`)
  if (schema.type) {
    const types = [].concat(schema.type)
    if (!types.some(type => matchesType(value, type))) return fail(`must be ${types.join(' or ')}`)
  }
  if (schema.enum && !schema.enum.includes(value)) return fail(`must be one of: ${schema.enum.join(', ')}`)

  const errors = []
  if (typeof value === 'string') {
    if (value.length < (schema.minLength ?? 0)) errors.push(...fail('is too short'))
    if (value.length > (schema.maxLength ?? Infinity)) errors.push(...fail('is too long'))
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) errors.push(...fail('has an invalid format'))
  } else if (typeof value === 'number') {
    if (value < (schema.minimum ?? -Infinity)) errors.push(...fail(`must be at least ${schema.minimum}`))
    if (value > (schema.maximum ?? Infinity)) errors.push(...fail(`must be at most ${schema.maximum}`))
  } else if (Array.isArray(value)) {
    if (value.length > (schema.maxItems ?? Infinity)) return fail(`has more than ${schema.maxItems} items`)
    if (schema.uniqueItems && new Set(value).size !== value.length) errors.push(...fail('has repeated items'))
    if (schema.items) value.forEach((item, index) => errors.push(...validate(item, schema.items, `${path}[${index}]`)))
  } else if (value && typeof value === 'object') {
    const properties = schema.properties ?? {}
    for (const key of schema.required ?? []) {
      if (!Object.hasOwn(value, key)) errors.push({ path: `${path}.${key}`, message: 'is required' })
    }
    for (const [key, child] of Object.entries(value)) {
      if (Object.hasOwn(properties, key)) errors.push(...validate(child, properties[key], `${path}.${key}`))
      else if (schema.additionalProperties === false) errors.push({ path: `${path}.${key}`, message: 'is not allowed' })
      else if (typeof schema.additionalProperties === 'object') {
        errors.push(...validate(child, schema.additionalProperties, `${path}.${key}`))
      }
    }
  }
  return errors
}
