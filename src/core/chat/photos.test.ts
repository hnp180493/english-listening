// Nhắn tin's photos (docs/chat.md §11): the prompt offers them only when they can be made, the answer's "photo" is
// kept, the message carries it through sync, and a browser makes at most PHOTOS_PER_DAY a day.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_FLAG } from '../admin';
import { isDeviceLocalKey, KEYS } from '../storage';
import { photoPrompt } from '../../features/chat/takePhoto';
import { clearPhotos, countPhoto, loadPhoto, photosLeftToday, PHOTOS_PER_DAY, savePhoto } from './photos';
import { chatSystem, pullPhotoLine, sanitizeChatTurn, type ChatContext } from './prompt';
import { parseMsg } from './threads';

const CTX: ChatContext = { who: 'park', name: 'Lily', persona: 'A florist.', player: { name: 'Nam', gender: 'male' }, hearts: 9, relation: 'dating', kids: [], known: [], remembers: [], recent: [], when: 'Saturday evening' };

beforeEach(() => {
  const map = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) },
    addEventListener: () => {},
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the prompt', () => {
  it('offers a photo only when one can be made, and says how', () => {
    const on = chatSystem({ ...CTX, photos: true });
    expect(on).toContain('PHOTOS (the "photo" part of the JSON)');
    expect(on).toContain('"photo": "" or the picture you send');
    expect(on).toContain('only when Nam asked for one');
    const off = chatSystem(CTX);
    expect(off).toContain('you cannot send photos right now');
    expect(off).not.toContain('or the picture you send');
  });

  it('the text first of all asks for no photo', () => {
    expect(chatSystem({ ...CTX, photos: true }, { since: 'yesterday', recent: [] })).not.toContain('PHOTOS');
  });
});

describe('the answer and the message', () => {
  it("keeps the answer's photo line", () => {
    const t = sanitizeChatTurn({ reply: 'Here you go!', mood: 'happy', photo: 'selfie at the shop counter, smiling' });
    expect(t?.photo).toBe('selfie at the shop counter, smiling');
    expect(sanitizeChatTurn({ reply: 'Hi' })?.photo).toBeUndefined();
  });

  it('a reply keeps its photo through storage and sync; the learner\'s own message has none', () => {
    const them = parseMsg({ id: 'abc-1', at: 5, from: 'them', text: 'Here!', photo: { desc: 'a selfie', dev: 'dev-1' } });
    expect(them?.photo).toEqual({ desc: 'a selfie', dev: 'dev-1' });
    expect(parseMsg({ id: 'abc-2', at: 5, from: 'me', text: 'x', photo: { desc: 'a', dev: 'd' } })?.photo).toBeUndefined();
    expect(parseMsg({ id: 'abc-3', at: 5, from: 'them', text: 'x', photo: { desc: '' } })?.photo).toBeUndefined();
  });
});

describe('the pictures kept on this browser', () => {
  it('are all gone once cleared ("Xóa dữ liệu", "Chơi lại thị trấn từ đầu")', async () => {
    await savePhoto('p-1', new Blob(['x']), 1);
    expect(await loadPhoto('p-1')).not.toBeNull();
    await clearPhotos();
    expect(await loadPhoto('p-1')).toBeNull();
  });

  it("the admin sandbox keeps its own: clearing it there never reaches the learner's", async () => {
    const opened: string[] = [];
    vi.stubGlobal('indexedDB', {
      open: (name: string) => {
        opened.push(name);
        throw new Error('no database in a test');
      },
    });
    for (const admin of [false, true]) {
      if (admin) window.localStorage.setItem(ADMIN_FLAG, '1');
      vi.resetModules(); // the mode is fixed when the app loads
      await (await import('./photos')).clearPhotos();
    }
    expect(opened).toHaveLength(2);
    expect(opened[0]).toBe('nghe-noi-am-photos');
    expect(opened[1]).not.toBe(opened[0]);
  });
});

describe('a photo written into the message', () => {
  it('a line that reads like one becomes the photo; an ordinary message is left alone', () => {
    expect(pullPhotoLine('Okay then, just this once. 😊\n\nselfie of Lily sitting on the park bench, smiling shyly')).toEqual({ reply: 'Okay then, just this once. 😊', photo: 'Lily sitting on the park bench, smiling shyly'.replace(/^/, 'selfie of ') });
    expect(pullPhotoLine('Here you go!\n[Photo: me at the shop counter]')).toEqual({ reply: 'Here you go!', photo: 'me at the shop counter' });
    expect(pullPhotoLine('I took a photo of the sunset yesterday!')).toBeNull();
    expect(pullPhotoLine('selfie of me at work')).toBeNull();
  });
});

describe('a day of photos on this browser', () => {
  it(`at most ${PHOTOS_PER_DAY}, again the next day; kept on this browser only`, () => {
    const day = new Date(2026, 11, 14, 10).getTime();
    expect(photosLeftToday(day)).toBe(PHOTOS_PER_DAY);
    for (let i = 0; i < PHOTOS_PER_DAY; i++) countPhoto(day);
    expect(photosLeftToday(day)).toBe(0);
    expect(photosLeftToday(day + 86_400_000)).toBe(PHOTOS_PER_DAY);
    expect(isDeviceLocalKey(KEYS.chatPhotoDay)).toBe(true);
  });
});

describe('the picture prompt', () => {
  it('names the person, keeps their drawn style and the scene, and stays PG', () => {
    const p = photoPrompt('Lily', 'selfie at the flower shop, apron on', true);
    expect(p).toContain('Lily');
    expect(p).toContain('reference picture');
    expect(p).toContain('ONE picture, not a grid');
    expect(p).toContain('selfie at the flower shop, apron on');
    expect(p).toContain('PG');
    expect(photoPrompt('Lily', 'x', false)).not.toContain('reference');
  });
});
