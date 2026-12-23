// Roofs laid with rounded shingles and walls of boards, drawn by the shader on the shapes the houses already have: no
// more triangles, no texture, no download. A run of vertices says what it is (Merge.surf); the
// pattern comes from the point's place on the house and the way its face looks, so it needs no UVs. It fades out where
// a shingle would be under two or three pixels, so nothing crawls far off.

import type { WebGLProgramParametersWithUniforms } from 'three';

export const SURF = { none: 0, shingle: 1, board: 2 } as const;

const VERTEX = /* glsl */ `#include <begin_vertex>
// (what the point needs is worked out here, a corner at a time: every wall, street and bench is drawn with this
// material, and most of the picture is neither a roof nor boards)
vSurf = vec3(0.0);
if (aSurf > 1.5) {
  if (abs(normal.y) < 0.4) vSurf = vec3(-1.0, 0.0, position.y / 0.13);
} else if (aSurf > 0.5 && normal.y > 0.25 && normal.y < 0.97) {
  float sfS = sqrt(1.0 - normal.y * normal.y);
  vSurf = vec3(1.0, dot(position.xz, vec2(-normal.z, normal.x)) / (sfS * 0.19), position.y / (sfS * 0.17));
}`;

const FRAGMENT = /* glsl */ `#include <color_fragment>
if (vSurf.x > 0.5) {
  vec2 sfQ = vSurf.yz;
  float sfFade = 1.0 - smoothstep(0.22, 0.5, max(fwidth(sfQ.x), fwidth(sfQ.y)));
  float sfR = floor(sfQ.y);
  float sfU = sfQ.x + mod(sfR, 2.0) * 0.5;
  float sfE = 0.42 * pow(abs(fract(sfU) - 0.5) * 2.0, 2.6);
  float sfV = fract(sfQ.y);
  // under its rounded edge a shingle shows the one of the row below, in its shadow
  float sfUnder = 1.0 - smoothstep(sfE - 0.05, sfE + 0.05, sfV);
  vec2 sfId = mix(vec2(floor(sfU), sfR), vec2(floor(sfQ.x + mod(sfR - 1.0, 2.0) * 0.5), sfR - 1.0), step(sfV, sfE));
  float sfT = fract(sin(dot(sfId, vec2(12.9898, 78.233))) * 43758.5453);
  float sfK = 0.92 + sfT * 0.2;
  sfK *= mix(1.0 + 0.1 * (1.0 - smoothstep(sfE, sfE + 0.45, sfV)), 0.72, sfUnder);
  diffuseColor.rgb *= mix(1.0, sfK, sfFade);
} else if (vSurf.x < -0.5) {
  float sfB = vSurf.z;
  float sfFade = 1.0 - smoothstep(0.2, 0.5, fwidth(sfB));
  float sfV = fract(sfB);
  float sfT = fract(sin(floor(sfB) * 91.7) * 4371.3);
  float sfK = (0.97 + sfT * 0.05) * (1.02 - 0.05 * sfV) * (1.0 - 0.24 * (1.0 - smoothstep(0.06, 0.16, sfV)));
  diffuseColor.rgb *= mix(1.0, sfK, sfFade);
}`;

export function addSurface(shader: WebGLProgramParametersWithUniforms): void {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute float aSurf;\nvarying vec3 vSurf;')
    .replace('#include <begin_vertex>', VERTEX);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vSurf;')
    .replace('#include <color_fragment>', FRAGMENT);
}
