// Where a scene's speakers stand (skin/SceneFrame.tsx): the room over the panel of a scene. SceneFlow puts whoever
// speaks there; with no such room (a side sheet: the bench, the radio) it shows them inside its panel as before.

import { createContext } from 'react';

export const TalkStandContext = createContext<HTMLElement | null>(null);
