import sign from './sign.js';
import boxes from './boxes.js';
import mixer from './mixer.js';
import doors from './doors.js';
import rail from './rail.js';
import shelf from './shelf.js';
import machine from './machine.js';
import factory from './factory.js';
import blueprint from './blueprint.js';
import vault from './vault.js';
import family from './family.js';
import { getScore } from '../storage.js';

// Idagdag dito ang bawat bagong level.
const LEVELS = { 1: sign, 2: boxes, 3: mixer, 4: doors, 5: rail, 6: shelf, 7: machine, 8: factory, 9: blueprint, 10: vault, 11: family };
export const TOTAL = 11;
/** Bubukas ang level kapag natapos ang nauna. Hindi na muling sasara ang natapos na. */
export const isLocked = (L, n) => n > 1 && !getScore(L.id, n) && !getScore(L.id, n - 1);
/** Ang level, o undefined ("Malapit na") kung wala pa ito sa napiling programming language. */
export const levelFor = (L, n) => LEVELS[n] && L[LEVELS[n].data] ? LEVELS[n] : undefined;
