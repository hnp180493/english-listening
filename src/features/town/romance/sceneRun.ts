// One courtship scene on the stage, from its beginning to its end. Its people are put there at the dark of a dip
// (stage travelTo 'warp'), and the dip runs its work even when the panel was closed on the way down: with the scene over
// by then nobody is put anywhere (they stayed held beside the player until some other scene ended). Pure, tested.

export interface SceneRun {
  /** A scene begins (the one before it, if any, is over): what its work at the dark asks. */
  begin: () => { on: () => boolean; still: (ids?: readonly string[]) => readonly string[] | undefined };
  /** Somebody of this scene has left already: not to be put there any more. */
  leave: (id: string) => void;
  end: () => void;
}

export function sceneRun(): SceneRun {
  let now = 0;
  let gone = new Set<string>();
  return {
    begin: () => {
      const mine = ++now;
      const left = (gone = new Set<string>());
      return { on: () => now === mine, still: (ids) => ids?.filter((id) => !left.has(id)) };
    },
    leave: (id) => void gone.add(id),
    end: () => void now++,
  };
}
