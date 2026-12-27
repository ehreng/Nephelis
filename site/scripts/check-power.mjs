#!/usr/bin/env node
/**
 * Sanity-check power-budget.json averages, non-negative loads,
 * and 1-to-1 sync with sensor-suite.json.
 * Usage: node scripts/check-power.mjs
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const budget = JSON.parse(
  readFileSync(join(__dirname, '../content/data/power-budget.json'), 'utf8')
);
const suite = JSON.parse(
  readFileSync(join(__dirname, '../content/data/sensor-suite.json'), 'utf8')
);

let failed = 0;

console.log('Power budget check (estimates)\n');

for (const mode of budget.modes || []) {
  let avg = 0;
  for (const load of mode.loads || []) {
    if (load.power_w < 0 || load.duty < 0 || load.duty > 1) {
      console.error(`FAIL ${mode.id}/${load.id}: invalid power_w or duty`);
      failed += 1;
    }
    avg += load.power_w * load.duty;
  }
  avg = Math.round(avg * 100) / 100;
  const stored = budget.derived_avg_w?.[mode.id];
  console.log(`  ${mode.id}: avg ${avg} W (n=${mode.loads.length} loads)`);
  if (stored != null && typeof stored === 'number') {
    const drift = Math.abs(stored - avg);
    if (drift > 0.15) {
      console.error(
        `FAIL ${mode.id}: derived_avg_w ${stored} drifts from computed ${avg} by ${drift}`
      );
      failed += 1;
    } else {
      console.log(`         stored derived_avg_w=${stored} OK`);
    }
  }
}

// Cross-check sensor-suite.json instruments against float_day (and matched float_night) loads
const floatDay = (budget.modes || []).find((m) => m.id === 'float_day');
const floatNight = (budget.modes || []).find((m) => m.id === 'float_night');
const nightLoadMap = { met: 'met_low', afn: 'afn_keep' };

if (floatDay) {
  const dayLoads = new Map((floatDay.loads || []).map((l) => [l.id, l]));
  const nightLoads = new Map((floatNight?.loads || []).map((l) => [l.id, l]));
  for (const ins of suite.instruments || []) {
    const dLoad = dayLoads.get(ins.id);
    if (!dLoad) {
      console.error(`FAIL float_day: missing sensor-suite instrument "${ins.id}"`);
      failed += 1;
      continue;
    }
    if (
      Math.abs(dLoad.power_w - ins.power_w) > 0.01 ||
      Math.abs(dLoad.duty - ins.duty_float_day) > 0.001
    ) {
      console.error(
        `FAIL float_day/${ins.id}: power/duty (${dLoad.power_w} W × ${dLoad.duty}) != sensor-suite.json (${ins.power_w} W × ${ins.duty_float_day})`
      );
      failed += 1;
    }
    const nightId = nightLoadMap[ins.id];
    const nLoad = nightId ? nightLoads.get(nightId) : null;
    if (nLoad && ins.duty_float_night != null) {
      if (
        Math.abs(nLoad.power_w - ins.power_w) > 0.01 ||
        Math.abs(nLoad.duty - ins.duty_float_night) > 0.001
      ) {
        console.error(
          `FAIL float_night/${nightId}: power/duty (${nLoad.power_w} W × ${nLoad.duty}) != sensor-suite.json (${ins.power_w} W × ${ins.duty_float_night})`
        );
        failed += 1;
      }
    }
  }
  if (failed === 0) {
    console.log('\n  sensor-suite.json <-> power-budget.json sync: OK');
  }
}

const major = String(budget.version || '0').split('.')[0];
if (budget.generation?.float_solar_w_peak_est == null) {
  if (Number(major) >= 1) {
    console.error('\nFAIL generation.float_solar_w_peak_est is null (required for v1+)');
    failed += 1;
  } else {
    console.log('\n  generation.float_solar_w_peak_est: null (TBD — expected for v0)');
  }
} else {
  console.log(`\n  generation.float_solar_w_peak_est: ${budget.generation.float_solar_w_peak_est} W`);
}
if (budget.storage?.battery_wh_est == null) {
  if (Number(major) >= 1) {
    console.error('FAIL storage.battery_wh_est is null (required for v1+)');
    failed += 1;
  } else {
    console.log('  storage.battery_wh_est: null (TBD — expected for v0)');
  }
} else {
  console.log(`  storage.battery_wh_est: ${budget.storage.battery_wh_est} Wh`);
}

if (failed > 0) {
  console.error(`\n${failed} power budget error(s).`);
  process.exit(1);
}
console.log('\nOK power budget sanity checks passed.');
