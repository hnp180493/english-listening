import { describe, expect, it } from 'vitest';
import { quietLine } from './send';
import { chatSystem, type ChatContext } from './prompt';

const MIN = 60_000;
const CTX: ChatContext = { who: 'lily', name: 'Lily', persona: 'A florist.', player: { name: 'Nam', gender: 'male' }, hearts: 9, relation: 'dating', kids: [], known: [], remembers: [], recent: [], when: 'evening' };

describe('the chat has been quiet for a while', () => {
  const now = 1_800_000_000_000;

  it('says nothing for a fresh chat or one with no messages', () => {
    expect(quietLine(undefined, now)).toBeNull();
    expect(quietLine(now - 5 * MIN, now)).toBeNull();
  });

  it('counts the game days that have passed, on the clock of the story', () => {
    expect(quietLine(now - 30 * MIN, now)).toMatch(/^A good while/);
    expect(quietLine(now - 25 * 60 * MIN, now)).toMatch(/^1 game day has passed since/);
    expect(quietLine(now - 3 * 24 * 60 * MIN, now)).toMatch(/^3 game days have passed since/);
  });

  it('tells the person that an earlier plan is past, and the prompt carries it', () => {
    const line = quietLine(now - 5 * 60 * MIN, now)!;
    expect(line).toMatch(/never ask whether it is still on/);
    expect(chatSystem({ ...CTX, quiet: line })).toContain(line);
    expect(chatSystem(CTX)).not.toContain('never ask whether it is still on');
  });
});
