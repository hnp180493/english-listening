import { Matrix4, MeshBasicMaterial, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { Birds } from './birds';

describe('the birds before they fly', () => {
  it('are in the scene for their shader with none drawn, then all of them in the sky', () => {
    const b = new Birds(new MeshBasicMaterial());
    expect(b.mesh.count).toBe(0);
    b.update(0, { x: 40, z: 40 }, { x: 40, y: 20, z: 60 }, 0, false, 0);
    expect(b.mesh.count).toBe(12);
    const m = new Matrix4();
    for (let i = 0; i < b.mesh.count; i++) {
      b.mesh.getMatrixAt(i, m);
      expect(new Vector3().setFromMatrixPosition(m).y).toBeGreaterThan(1);
    }
  });
});
