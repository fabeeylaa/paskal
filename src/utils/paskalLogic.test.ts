import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDistanceMeters,
  formatDistanceIndonesian,
  isWithinStampRadius,
} from './calculateDistance';
import {
  collectStampForDestination,
  createInitialPasKalState,
  evaluateAchievements,
} from './stampHelpers';
import { JAKARTA_DESTINATIONS } from '../data/destinations';

test('Haversine distance returns ~0m for identical coordinates', () => {
  const dist = calculateDistanceMeters(-6.1352, 106.8133, -6.1352, 106.8133);
  assert.ok(dist < 0.01);
});

test('Haversine distance between Kota Tua and Monas is roughly 4.7 km', () => {
  const kotaTua = JAKARTA_DESTINATIONS.find((d) => d.id === 'kota-tua')!;
  const monas = JAKARTA_DESTINATIONS.find((d) => d.id === 'monas')!;
  const dist = calculateDistanceMeters(
    kotaTua.coordinates.lat,
    kotaTua.coordinates.lng,
    monas.coordinates.lat,
    monas.coordinates.lng
  );
  assert.ok(dist > 4400 && dist < 5100, `Expected ~4700m, got ${dist}`);
});

test('isWithinStampRadius enforces strict 100-meter threshold', () => {
  assert.equal(isWithinStampRadius(null), false);
  assert.equal(isWithinStampRadius(-5), false);
  assert.equal(isWithinStampRadius(0), true);
  assert.equal(isWithinStampRadius(99.9), true);
  assert.equal(isWithinStampRadius(100), true);
  assert.equal(isWithinStampRadius(100.1), false);
});

test('formatDistanceIndonesian formats meters and kilometers with comma', () => {
  assert.equal(formatDistanceIndonesian(84), '84 m');
  assert.equal(formatDistanceIndonesian(1460), '1,5 km');
});

test('collectStampForDestination records stamp, prevents duplicates, and unlocks first-step achievement', () => {
  const initial = createInitialPasKalState(false);
  const firstResult = collectStampForDestination(
    initial,
    'kota-tua',
    '2026-12-05T10:30:00.000Z',
    0.42
  );

  assert.equal(firstResult.added, true);
  assert.equal(firstResult.nextState.stamps.length, 1);
  assert.equal(firstResult.nextState.journal.length, 1);
  assert.ok(firstResult.newlyUnlockedAchievementIds.includes('first-step'));

  // Attempt duplicate stamp
  const duplicateResult = collectStampForDestination(
    firstResult.nextState,
    'kota-tua',
    '2026-12-05T11:00:00.000Z',
    0.75
  );
  assert.equal(duplicateResult.added, false);
  assert.equal(duplicateResult.nextState.stamps.length, 1);
});

test('evaluateAchievements unlocks category and multi-destination badges accurately', () => {
  let state = createInitialPasKalState(false);
  const targets = ['kota-tua', 'museum-fatahillah', 'glodok', 'pecenongan', 'monas'];
  for (const id of targets) {
    state = collectStampForDestination(state, id, '2026-12-05T10:00:00.000Z', 0.5).nextState;
  }

  const unlocked = evaluateAchievements(state.stamps);
  assert.ok(unlocked.includes('first-step'));
  assert.ok(unlocked.includes('batavia-walker'));
  assert.ok(unlocked.includes('history-seeker'));
  assert.ok(unlocked.includes('culinary-hunter'));
  assert.ok(unlocked.includes('halfway-pioneer'));
  assert.equal(unlocked.includes('jakarta-master'), false);
});

import {
  createJournalEntry,
  deleteJournalEntry,
  updateJournalEntry,
  validateJournalInput,
  hasValidationErrors,
} from './journalCrud';

test('Journal CRUD: create, update, delete keeps stamps intact', () => {
  const base = collectStampForDestination(
    createInitialPasKalState(false),
    'monas',
    '2026-12-01T03:00:00.000Z',
    0.5
  ).nextState;
  const input = {
    destinationId: 'kota-tua',
    visitedAt: '2026-12-03T05:00:00.000Z',
    title: 'Sore di Fatahillah',
    note: 'Naik sepeda ontel keliling lapangan.',
    rating: 5,
  };
  const { nextState: created, entry } = createJournalEntry(base, input, '2026-12-03T06:00:00.000Z');
  assert.equal(created.journal.length, 2);
  assert.equal(created.journal[0].id, entry.id, 'newest visit first');
  assert.equal(entry.manual, true);

  const updated = updateJournalEntry(created, entry.id, { ...input, note: 'Ubah isi', rating: 3 });
  const edited = updated.journal.find((e) => e.id === entry.id)!;
  assert.equal(edited.note, 'Ubah isi');
  assert.equal(edited.rating, 3);

  const deleted = deleteJournalEntry(updated, entry.id);
  assert.equal(deleted.journal.length, 1);
  assert.equal(deleted.stamps.length, 1, 'stamps are not removed with notes');
});

test('Journal validation rejects empty note and missing destination', () => {
  const errors = validateJournalInput({
    destinationId: '',
    visitedAt: '2026-12-03T05:00:00.000Z',
    title: '',
    note: '   ',
    rating: null,
  });
  assert.ok(hasValidationErrors(errors));
  assert.ok(errors.destinationId);
  assert.ok(errors.note);
});
