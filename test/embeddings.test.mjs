import assert from "node:assert/strict";
import test from "node:test";

import { cosineToScore } from "../src/embeddings.js";
import {
  DEFAULT_SEMANTIC_CALIBRATION,
  EXPANDED_SEMANTIC_CALIBRATION,
  LEGACY_SEMANTIC_CALIBRATION,
} from "../src/semantic-model-version.mjs";

test("expanded-model calibration interpolates monotonically between knots", () => {
  const score = value => cosineToScore(value, EXPANDED_SEMANTIC_CALIBRATION);
  assert.equal(score(0.2), 2);
  assert.equal(score(0.596550107), 34);
  assert.equal(score(0.741), 86);
  assert.equal(score(0.7617661941), 93);
  assert.equal(score(0.9), 100);

  const scores = EXPANDED_SEMANTIC_CALIBRATION.cosine_knots.map(score);
  assert.deepEqual(scores, [2, 3, 6, 9, 14, 34, 49, 70, 77, 93, 100]);
});

test("r2 calibration clips, interpolates and rounds the shipped display score", () => {
  assert.equal(DEFAULT_SEMANTIC_CALIBRATION.model_release, "major-agnostic-bge-2026-10-15-r2");
  assert.equal(cosineToScore(-0.5), 0);
  assert.equal(cosineToScore(0.2), 0);
  assert.equal(cosineToScore(0.4), 28);
  assert.equal(cosineToScore(0.6), 64);
  assert.equal(cosineToScore(0.8), 100);
  assert.equal(cosineToScore(1), 100);
});

test("legacy revisions keep the previous affine display score", () => {
  assert.equal(cosineToScore(0.7891, LEGACY_SEMANTIC_CALIBRATION), 56);
});
