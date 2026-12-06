// Scenes Qwen builds on brad's PC (plans/qwen/queue/014-022): one module per plan.
import { SCENES as POWER } from './q-power.js';
import { SCENES as PART } from './q-part-ways.js';
import { SCENES as PONDER } from './q-ponder.js';
import { SCENES as HATS } from './q-try-hats.js';
import { SCENES as HATWIND } from './q-hat-wind.js';
import { SCENES as GLASSES } from './q-glasses.js';
import { SCENES as UMBRELLA } from './q-umbrella.js';
import { SCENES as KEYDOOR } from './q-key-door.js';
import { SCENES as SWEEP } from './q-sweep.js';
import { SCENES as BORROW } from './q-borrow.js';
import { SCENES as POND } from './q-pond.js';
import { SCENES as PONDQP } from './q-pond-qp.js';
import { SCENES as GLASSESQP } from './q-glasses-qp.js';
import { SCENES as KEYDOORQP } from './q-key-door-qp.js';

import { SCENES as Q_WAIT } from './q-wait.js';
import { SCENES as Q_CALL } from './q-call.js';
import { SCENES as Q_PUT_DOWN } from './q-put-down.js';
import { SCENES as Q_PHOTO } from './q-photo.js';
import { SCENES as Q_STICK_UP } from './q-stick-up.js';
import { SCENES as Q_POLISH } from './q-polish.js';
import { SCENES as Q_BLOOM } from './q-bloom.js';
import { SCENES as Q_HANG_UP } from './q-hang-up.js';
import { SCENES as Q_SHOWER } from './q-shower.js';
import { SCENES as Q_SWITCH_ON } from './q-switch-on.js';
export const SCENES = { ...POWER, ...PART, ...PONDER, ...HATS, ...HATWIND, ...GLASSES, ...UMBRELLA, ...KEYDOOR, ...SWEEP, ...BORROW, ...POND, ...PONDQP, ...GLASSESQP, ...KEYDOORQP, ...Q_WAIT, ...Q_CALL, ...Q_PUT_DOWN, ...Q_PHOTO, ...Q_STICK_UP, ...Q_POLISH, ...Q_BLOOM, ...Q_HANG_UP, ...Q_SHOWER, ...Q_SWITCH_ON };
