import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import test from 'node:test';

const dir = new URL('../renovate/', import.meta.url);
const presets = Object.fromEntries(readdirSync(dir).filter(file => file.endsWith('.json'))
  .map(file => [file.slice(0, -5), JSON.parse(readFileSync(new URL(file, dir), 'utf8'))]));

// Checks do not catch visual changes, so a person merges every major.
test('no preset merges a major by itself', () => {
  for (const [name, preset] of Object.entries(presets)) {
    assert.notEqual(preset.automerge, true, `${name}: top-level automerge also merges majors`);
    for (const rule of preset.packageRules ?? []) {
      if (rule.automerge !== true) continue;
      const types = rule.matchUpdateTypes ?? [];
      assert.ok(types.length, `${name}: "${rule.description}" merges without matchUpdateTypes, so majors too`);
      assert.ok(!types.includes('major'), `${name}: "${rule.description}" merges majors`);
    }
  }
});

test('every category builds on the default preset', () => {
  for (const [name, preset] of Object.entries(presets)) {
    if (name === 'default') continue;
    assert.deepEqual(preset.extends, ['github>fulldotdev/.github//renovate/default'], name);
  }
});
