import { templateById } from './catalog.js?v=10';

const choices = {
  surface: ['pages', 'studio', 'local'],
  view: ['home', 'room', 'gallery', 'editor', 'reveal', 'recap', 'library', 'export', 'account', 'lobbies', 'host', 'feedback'],
  browser: ['Chrome', 'Edge', 'Firefox', 'Safari', 'Opera', 'Other'],
  os: ['Android', 'iOS', 'Windows', 'macOS', 'ChromeOS', 'Linux', 'Other'],
  device: ['phone', 'tablet', 'desktop', 'other'],
  visibility: ['visible', 'hidden'],
  phase: ['lobby', 'countdown', 'create', 'vote', 'results', 'finished'],
  mode: ['classic', 'same', 'topics', 'relaxed'],
  role: ['host', 'player', 'spectator'],
  action: ['createRoom', 'joinRoom', 'quickPlay', 'resume', 'ready', 'start', 'settings', 'reroll', 'caption', 'vote',
    'buddy', 'next', 'replay', 'chat', 'leave', 'kick', 'kickVote', 'syncProfile'],
  outcome: ['pending', 'ok', 'error'],
  templateArea: ['editor', 'reveal', 'recap', 'library', 'export'],
};

const numbers = {
  browserMajor: [1, 999], feedbackVersion: [0, 999_999_999], catalogVersion: [1, 999_999],
  viewportWidth: [100, 4000, 100], viewportHeight: [100, 4000, 100],
  round: [0, 10], rounds: [1, 10], players: [0, 30], connectedPlayers: [0, 30],
  secondsLeft: [0, 3600, 5], httpStatus: [100, 599],
};

// Rebuild from public enums, bounded numbers and independent diagnostic identifiers at each trust boundary.
export function sanitizeReportContext(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || input.schemaVersion !== 1) return;
  const packet = { schemaVersion: 1 };
  for (const [key, allowed] of Object.entries(choices)) {
    if (allowed.includes(input[key])) packet[key] = input[key];
  }
  for (const [key, [min, max, step = 1]] of Object.entries(numbers)) {
    const value = input[key];
    if (Number.isInteger(value) && value >= min && value <= max && value % step === 0) packet[key] = value;
  }
  for (const key of ['online', 'authenticated']) {
    if (typeof input[key] === 'boolean') packet[key] = input[key];
  }
  if (typeof input.session === 'string' && /^[a-f0-9]{24}$/.test(input.session)) packet.session = input.session;
  if (typeof input.release === 'string' && /^[a-f0-9]{40}$/.test(input.release)) packet.release = input.release;
  if (templateById.has(input.templateId)) packet.templateId = input.templateId;
  else delete packet.templateArea;
  if (Object.keys(packet).length > 1) return packet;
}
