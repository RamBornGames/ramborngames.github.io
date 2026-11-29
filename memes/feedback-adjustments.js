// Both the Worker and the browser validate the same small declarative format.
export const adjustmentTargets = {
  'caption-editor': 'Caption editor',
  'room-chat': 'Room chat',
  'lobby-roster': 'Player list',
};
export const adjustmentProperties = {
  'font-size': { label: 'Text size', unit: 'px', values: [16, 18, 20, 22, 24] },
  'line-height': { label: 'Line spacing', unit: '%', values: [125, 140, 155, 170] },
};

export function normalizeAdjustment(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).length !== 3 || !['target', 'property', 'value'].every(key => Object.hasOwn(input, key))) return null;
  const { target, property, value } = input;
  if (typeof target !== 'string' || !Object.hasOwn(adjustmentTargets, target) ||
      typeof property !== 'string' || !Object.hasOwn(adjustmentProperties, property) ||
      !adjustmentProperties[property].values.includes(value)) return null;
  return { target, property, value };
}

export const adjustmentKey = ({ target, property }) => target + '.' + property;
export function validAdjustmentMap(map) {
  if (!map || typeof map !== 'object' || Array.isArray(map) ||
      ![null, Object.prototype].includes(Object.getPrototypeOf(map))) return false;
  return Object.entries(map).every(([key, value]) => {
    const [target, property] = key.split('.');
    const change = normalizeAdjustment({ target, property, value });
    return change && adjustmentKey(change) === key;
  });
}
export function describeAdjustment({ target, property, value }) {
  const { label, unit } = adjustmentProperties[property];
  return `${adjustmentTargets[target]} · ${label.toLowerCase()} ${value}${unit}`;
}

export function applyAdjustments(adjustments, style) {
  for (const target of Object.keys(adjustmentTargets)) {
    for (const [property, { unit }] of Object.entries(adjustmentProperties)) {
      const variable = `--feedback-${target}-${property}`;
      const value = adjustments?.[adjustmentKey({ target, property })];
      if (normalizeAdjustment({ target, property, value })) style.setProperty(variable, value + unit);
      else style.removeProperty(variable);
    }
  }
}
