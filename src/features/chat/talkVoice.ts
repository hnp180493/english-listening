// The voice of a talk face to face (docs/chat.md §16): the browser's, ALWAYS. The panel speaks through here only, so the paid AI
// voice is never asked for an answer, whatever Cài đặt says.

import { spokenText } from '../../core/chat/voice';
import { cityPerson } from '../../core/town/cityPeople';
import { cityVoice, westbaySpeakVoice } from '../../core/town/cityVoices';
import { speak } from '../../core/tts';

export function speakTalk(who: string, words: string, owner: object, onStart: () => void): Promise<void> {
  const text = spokenText(words);
  const voice = westbaySpeakVoice(cityVoice(who), text, { voice: `scene-${who}`, gender: cityPerson(who)?.gender ?? 'female' });
  return speak(text, { mode: 'connected', browserOnly: true, owner, ...(voice ? { voice } : {}), onStart });
}
