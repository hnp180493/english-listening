import { describe, expect, it } from 'vitest';
import { pendingTurns } from './pendingTurn';

interface Turn {
  text: string;
  error?: string;
  done?: readonly string[];
}

describe('the message on its way, by person', () => {
  it('a message that fails after its chat was left is there, failed, when the chat opens again', () => {
    const turns = pendingTurns<Turn>();
    const leave = turns.watch('park', () => {});
    turns.set('park', { text: 'I had a long day' });
    leave();
    turns.set('park', (p) => p && { ...p, error: 'busy' });
    expect(turns.of('park')).toEqual({ text: 'I had a long day', error: 'busy' });
    expect(turns.of('cafe')).toBeNull();
  });

  it('a chat opened again before the answer hears of it as it comes', () => {
    const turns = pendingTurns<Turn>();
    turns.watch('park', () => {})();
    turns.set('park', { text: 'hi' });
    let heard = 0;
    turns.watch('park', () => heard++);
    turns.set('park', (p) => p && { ...p, error: 'busy' });
    turns.set('park', (p) => p);
    expect(heard).toBe(1);
  });

  it('an answer that is stored is typed out only while somebody watches: a chat left then shows the stored messages', () => {
    const turns = pendingTurns<Turn>();
    turns.set('park', { text: 'hi' });
    turns.set('park', (p) => p && { ...p, done: ['a'] });
    expect(turns.of('park')).toBeNull();
    const leave = turns.watch('park', () => {});
    turns.set('park', { text: 'hi', done: ['a'] });
    expect(turns.of('park')).not.toBeNull();
    leave();
    expect(turns.of('park')).toBeNull();
  });
});
