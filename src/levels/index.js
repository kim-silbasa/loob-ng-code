import sign from './sign.js';
import boxes from './boxes.js';
import mixer from './mixer.js';
import doors from './doors.js';
import rail from './rail.js';
import shelf from './shelf.js';
import machine from './machine.js';
import factory from './factory.js';

// Idagdag dito ang bawat bagong level.
const LEVELS = { 1: sign, 2: boxes, 3: mixer, 4: doors, 5: rail, 6: shelf, 7: machine, 8: factory };
export const TOTAL = 11;
/** Ang level, o undefined ("Malapit na") kung wala pa ito sa napiling programming language. */
export const levelFor = (L, n) => LEVELS[n] && L[LEVELS[n].data] ? LEVELS[n] : undefined;
