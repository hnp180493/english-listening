// The lamps on the roofs of the police car and the ambulance (./traffic.ts).
import { Group, Mesh } from 'three';
import { expect, it } from 'vitest';
import { TrafficLayer } from './traffic';

it("the ambulance's lamps take turns with no police car out", () => {
  // the layer without its models: only what the two calls touch
  const layer = Object.create(TrafficLayer.prototype) as TrafficLayer;
  const ambLamps = [new Mesh(), new Mesh()];
  Object.assign(layer, { t: 0, patrol: new Group(), ambulance: new Group(), lamps: [new Mesh(), new Mesh()], ambLamps, ctx: { inRoom: () => false, lift: () => 0 }, parkDriver: () => {}, putDriver: () => {} });
  const seen = new Set<string>();
  for (let i = 0; i < 120; i++) {
    // the order of ../../streets/streetsWorld.ts, every frame
    layer.setPatrol(null, 1 / 60, 0);
    layer.setAmbulance({ x: i * 0.1, y: 0, heading: 0, flash: true }, 1 / 60, 0);
    seen.add(ambLamps.map((m) => m.visible).join());
  }
  expect([...seen].sort()).toEqual(['false,true', 'true,false']);
});
