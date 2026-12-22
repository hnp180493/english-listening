// The 42 clips to be listened to (`#/duyet-k7q2m9x4?nghi`, ./SuspectClips): cut out of packs of several lines (commit
// 008695f8, 592 clips), and too short or too long for their words (more than 20 or fewer than 8 characters a second). The
// owner heard one of them stop short (2026-12-18). A number cannot tell a clip cut early from somebody talking fast: only an
// ear can. Once they are all judged and the bad ones made again, this file and its page can go.

export interface SuspectClip {
  /** The clip's key in the manifest; its file is `<key>.mp3`. */
  key: string;
  /** Characters a second: high = maybe cut short, low = maybe too much in it. */
  rate: number;
  voice: string;
  text: string;
}

export const SUSPECT_CLIPS: readonly SuspectClip[] = [
  { key: '3g4sconkgen42', rate: 24.3, voice: 'Charon', text: 'Come here, quick! Look at the baby!' },
  { key: '3f6rj6zakaezc', rate: 24, voice: 'Orus', text: 'Righto. What\'s wrong with it?' },
  { key: 'vssqvvuysfk2', rate: 23.9, voice: 'Orus', text: 'He didn\'t wait to tell you. Why should I?' },
  { key: '1qi40k3gwlyb5', rate: 23.6, voice: 'Fenrir', text: 'I think I need to walk by myself for a bit.' },
  { key: '3ciaig0tv4n6d', rate: 23.1, voice: 'Charon', text: 'Max! What have you done?' },
  { key: 'av7pcgmc2ljj', rate: 22.9, voice: 'Zephyr', text: '...That was a joke, wasn\'t it?' },
  { key: '3f3tezynzl54t', rate: 22.9, voice: 'Charon', text: 'Look, the baby\'s watching the trees.' },
  { key: '3eqnoxdg4aahl', rate: 22.7, voice: 'Umbriel', text: 'Come here, quick! Look at the baby!' },
  { key: 'j2n91kesgz8t', rate: 22.6, voice: 'Orus', text: 'What d\'you need?' },
  { key: '2jsn3h3x192ox', rate: 22.4, voice: 'Zephyr', text: 'Come here, quick! Look at the baby!' },
  { key: '1p0pojkl5fzv7', rate: 22.1, voice: 'Orus', text: 'Sorry\'s cheap, mate.' },
  { key: 'n4slauu1srhl', rate: 22, voice: 'Fenrir', text: 'I\'m hurt. I\'m not going to hide that.' },
  { key: '2hrkvt6ms66sy', rate: 21.5, voice: 'Zephyr', text: 'Neither of you come to the cinema tonight.' },
  { key: '1pigfe9pgvenu', rate: 21.3, voice: 'Charon', text: 'Listen. The baby\'s telling you a story.' },
  { key: '3irtw8q3xjubh', rate: 21.2, voice: 'Aoede', text: 'Come here, quick! Look at the baby!' },
  { key: '1jru1aum2aju9', rate: 20.9, voice: 'Charon', text: 'Wow. A house tour. And I thought we were gedding ice cream.' },
  { key: '110qa4jgxofye', rate: 20.8, voice: 'Leda', text: 'I think you should go now.' },
  { key: 'j54w1qhurk3d', rate: 20.8, voice: 'Callirrhoe', text: 'I don\'t think we\'re right for each other.' },
  { key: '6616oouxwa2r', rate: 20.7, voice: 'Zephyr', text: 'That\'s just the trailer. The full scene comes later.' },
  { key: 'ifn6xq7ht2j7', rate: 20.6, voice: 'Orus', text: 'Found it funny again.' },
  { key: '26qumwwggbm2', rate: 20.6, voice: 'Zephyr', text: 'We\'re changing the posters today.' },
  { key: '2cpujz9uzza2l', rate: 20.3, voice: 'Aoede', text: 'At least you were honest. I\'ll give you that.' },
  { key: '3r7id62pxsq5v', rate: 20.3, voice: 'Puck', text: 'I won\'t promise. I just won\'t do it.' },
  { key: 'uz71ppt6wxz7', rate: 20.2, voice: 'Puck', text: 'I hope we can still be friends someday.' },
  { key: '3bh64gl0hlhmh', rate: 20.1, voice: 'Aoede', text: 'Sure. Let me turn the sign around.' },
  { key: '2ffl86031m5xs', rate: 20, voice: 'Aoede', text: 'Look, the baby\'s watching the trees.' },
  { key: '2qfy8vwgyih90', rate: 15.5, voice: 'Orus', text: 'Zoe. And Lily. Two of them.' },
  { key: '1t8fufcb9025t', rate: 8, voice: 'Achernar', text: 'Oh. Okay. Pip, come here. Sit.' },
  { key: '2gh5lym7uocia', rate: 8, voice: 'Zephyr', text: 'You lied. To him. To her. To me. All along.' },
  { key: 't8uhxtaangqi', rate: 7.7, voice: 'Algenib', text: 'Okay. Sit down. Chip, move over.' },
  { key: '15ufkn87dxm1c', rate: 7.7, voice: 'Algenib', text: 'I need to lock up now. Alone.' },
  { key: '3tvraojwtr9z0', rate: 7.7, voice: 'Umbriel', text: 'Okay. Okay. Um. Can I put this down first?' },
  { key: '17pqtywpgitsy', rate: 7.7, voice: 'Umbriel', text: '...Okay. I... um. I think I understand.' },
  { key: '3lddtzn2hxidq', rate: 7.6, voice: 'Orus', text: 'I said you make her cry, I fix your phone. Country music.' },
  { key: '3fzckprwp5c23', rate: 7.4, voice: 'Aoede', text: '...Yeah. I kind of felt that coming.' },
  { key: '1uwruffk6j8xg', rate: 7, voice: 'Zephyr', text: 'Someone else? ...Oh.' },
  { key: '1tu4voxbf9azr', rate: 6.9, voice: 'Leda', text: 'Oh. It\'s the other kind. Okay. Come in. Sit.' },
  { key: '1xhrw7hl4uheq', rate: 6.9, voice: 'Algenib', text: 'I\'ll say more. One more sentence a day. Okay? Try me.' },
  { key: 'kvyplfkeuc80', rate: 6.8, voice: 'Despina', text: 'I will. Drink some water. I mean it.' },
  { key: '2iiv3p3s4ooi2', rate: 6.7, voice: 'Umbriel', text: 'You too. And if you ever... no. Sorry. That\'s not fair. You too.' },
  { key: 'bwceeylwu4rm', rate: 6.5, voice: 'Leda', text: 'I know I get loud when I\'m upset. I\'m sorry.' },
  { key: '2cwy2mhceuoaj', rate: 6.1, voice: 'Leda', text: 'You too. And... water the plant sometimes?' },
];
