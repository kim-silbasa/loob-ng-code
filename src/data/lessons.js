// Hati-hati na paliwanag ng bawat card sa "Ipakita", para sa bawat language.
// Bahagi: [token, uri, role, type?]   uri: f = salita ng language, n = ikaw ang nagpangalan, v = value, s = simbolo
// Nasa i18n ang paliwanag ng role (part.<role>). Ang '( )' ay tumutugma sa dalawang simbolo.
// also: ibang pangalang gagana rin. { kind, from, to, what?, code? }  (also.<kind> sa i18n)
const semi = [';', 's', 'semi'], is = ['=', 's', 'assign'], block = ['{ }', 's', 'block'], colon = [':', 's', 'colon'];
const age = ['age', 'n', 'usedVar'], gte = ['>=', 's', 'gte'], ret = ['return', 'f', 'return'], i = ['i', 'n', 'counter'];
const variable = (from, what, code, to = ['dog']) => ({ kind: 'var', from, to, what, code });
const named = (kind, from, to, code) => ({ kind, from, to: [].concat(to), code });
const sums = (mark, divide) => [
  [['+', 's', 'add'], ['-', 's', 'sub'], ['5', 'v', 'num'], mark],
  [['*', 's', 'mul'], ['5', 'v', 'num'], mark],
  divide,
  [['%', 's', 'mod'], ['5', 'v', 'num'], mark],
  [['( )', 's', 'group'], ['*', 's', 'mulFirst'], ['+', 's', 'addLast'], mark]
];
const note = ['//', 'f', 'answer'], hash = ['#', 'f', 'answer'];
/** Ang apat na kahon: pangalan, halaga, at type sa language na iyon. */
const boxes = (w, types, head, tail) => [['name', '"Ana"', 'vText', 'person', ['dog', 'known']], ['age', '18', 'vInt', 'age', ['x', 'dog']], ['grade', '95.5', 'vDec', 'grade', ['g', 'dog']], [w.passed, null, 'vBool', 'passed', ['p', 'dog']]]
  .map(([name, v, role, what, to], k) => ({ parts: [...head(k), [name, 'n', 'varName'], is, [v ?? (types[3] === 'bool' ? 'True' : 'true'), 'v', role, types[k]], ...tail], also: variable(name, what, null, to) }));

const java = {
  sign: w => [
    { parts: [['System.out.println', 'f', 'print'], ['( )', 's', 'printBox'], [`"${w.hello}"`, 'v', 'text'], semi] },
    { parts: [['" "', 's', 'quotes'], [w.hello, 'v', 'words']] },
    { parts: [['//', 'f', 'comment'], [w.greetNote, 'v', 'note']] },
    { parts: [['Scanner', 'f', 'scanner'], ['in', 'n', 'scanName'], ['System.in', 'f', 'keyboard'], ['String', 'f', 'tString'], ['name', 'n', 'varName'], ['nextLine', 'f', 'waitLine']], also: variable('name', 'person', ['String name = in.nextLine();'], ['player', 'dog']) }
  ],
  boxes: w => boxes(w, ['String', 'int', 'double', 'boolean'], k => [[['String', 'int', 'double', 'boolean'][k], 'f', ['tString', 'tInt', 'tDouble', 'tBool'][k]]], [semi]),
  mixer: () => sums(note, [['/', 's', 'divInt'], ['5.0', 'v', 'decNum'], ['5', 'v', 'num'], note]),
  doors: () => [
    { parts: [['if', 'f', 'if'], age, gte, ['18', 'v', 'num'], block] },
    { parts: [['else if', 'f', 'elseIf'], age, gte, ['13', 'v', 'num'], block] },
    { parts: [['else', 'f', 'else'], block] },
    { parts: [gte, ['>', 's', 'gt'], ['==', 's', 'eq'], ['!=', 's', 'neq']] },
    { parts: [['&&', 's', 'and'], ['||', 's', 'or'], ['!', 's', 'not']] }
  ],
  rail: () => [
    { parts: [['for', 'f', 'for'], ['int i = 0', 'v', 'start'], ['i < 3', 'v', 'until'], ['i++', 'v', 'step'], ['{ }', 's', 'repeat']], also: named('loop', 'i', 'dog') },
    { parts: [['<', 's', 'lt'], ['true', 'f', 'goOn'], ['false', 'f', 'stopNow']] },
    { parts: [['int', 'f', 'tInt'], i, ['++', 's', 'plusOne'], semi] },
    { parts: [['while', 'f', 'while'], ['i < 3', 'v', 'until'], ['i++', 'v', 'mustChange'], ['{ }', 's', 'repeat']] }
  ],
  shelf: () => [
    { parts: [['int[]', 'f', 'arrType'], ['nums', 'n', 'listName'], is, ['{ }', 's', 'listBox'], [',', 's', 'comma']], also: variable('nums', 'nums', null, ['n', 'dog']) },
    { parts: [['nums', 'n', 'listName'], ['[ ]', 's', 'idx'], ['0', 'v', 'first'], ['2', 'v', 'third']] },
    { parts: [['nums', 'n', 'listName'], ['.length', 'f', 'length'], ['3', 'v', 'howMany']] },
    { parts: [['i = 0', 'v', 'fromFirst'], ['nums.length', 'v', 'toLast'], ['i++', 'v', 'step'], ['nums[i]', 'v', 'each']] }
  ],
  machine: (w, d) => [
    { parts: [['static', 'f', 'static'], ['int', 'f', 'retType'], [w.twice, 'n', 'fnName'], ['int n', 'v', 'param'], ret], also: named('fn', w.twice, ['x', 'dog'], [d.defs[0]]) },
    { parts: [[w.twice, 'n', 'fnName'], ['( )', 's', 'paramBox'], ['int n', 'n', 'param']], also: named('param', 'n', ['num', 'dog'], [d.defs[0]]) },
    { parts: [ret, ['n * 2', 'v', 'result'], semi] },
    { parts: [[w.twice, 'n', 'call'], ['( )', 's', 'argBox'], ['4', 'v', 'arg']] }
  ],
  blueprint: w => [
    { parts: [['class', 'f', 'class'], ['Robot', 'n', 'className'], ['{ }', 's', 'classBox']], also: named('class', 'Robot', ['Machine', 'Dog'], ['class Robot { }']) },
    { parts: [['String', 'f', 'tString'], ['name', 'n', 'attr'], ['int', 'f', 'tInt'], ['battery', 'n', 'attr'], semi], also: named('attr', 'name', ['label', 'dog'], ['class Robot { String name; }']) },
    { parts: [['Robot', 'n', 'ctorName'], ['String n', 'v', 'param'], ['name', 'n', 'attrUse'], is, ['n', 'v', 'came']] },
    { parts: [['void', 'f', 'void'], [w.greet, 'n', 'methodName'], ['( )', 's', 'noParam'], ['System.out.println', 'f', 'print']], also: named('fn', w.greet, 'dog', [`void ${w.greet}() { System.out.println(name); }`]) },
    { parts: [['Robot', 'n', 'classUse'], ['a', 'n', 'objName'], ['new', 'f', 'new'], ['"Byte"', 'v', 'toCtor']], also: variable('a', 'robot', ['Robot a = new Robot("Byte");'], ['robot1', 'dog']) }
  ],
  vault: () => [
    { parts: [['private', 'f', 'private'], ['int', 'f', 'tInt'], ['battery', 'n', 'attr'], is, ['50', 'v', 'vInt', 'int']] },
    { parts: [['public', 'f', 'public'], ['void', 'f', 'void'], ['walk', 'n', 'methodName'], block] },
    { parts: [['public', 'f', 'public'], ['int', 'f', 'retType'], ['getBattery', 'n', 'getName'], ret, ['battery', 'n', 'attrUse']] },
    { parts: [['setBattery', 'n', 'setName'], ['int b', 'v', 'param'], ['if', 'f', 'check'], ['&&', 's', 'and'], ['battery = b', 'v', 'store']] }
  ],
  family: () => [
    { parts: [['class', 'f', 'class'], ['Dancer', 'n', 'child'], ['extends', 'f', 'extends'], ['Robot', 'n', 'parent']], also: named('class', 'Dancer', ['Performer', 'Dog']) },
    { parts: [['Dancer', 'n', 'ctorName'], ['String n', 'v', 'param'], ['super', 'f', 'super'], ['n', 'v', 'came']] },
    { parts: [['@Override', 'f', 'override'], ['String', 'f', 'retType'], ['act', 'n', 'sameName'], ret] },
    { parts: [['Robot', 'n', 'parentType'], ['r', 'n', 'objName'], ['new', 'f', 'new'], ['Dancer', 'n', 'realType'], ['act', 'n', 'callMethod']] }
  ]
};
const javascript = {
  sign: w => [
    { parts: [['console.log', 'f', 'print'], ['( )', 's', 'printBox'], [`"${w.hello}"`, 'v', 'text'], semi] },
    java.sign(w)[1], java.sign(w)[2],
    { parts: [['let', 'f', 'let'], ['name', 'n', 'varName'], is, ['prompt', 'f', 'waitLine'], semi], also: variable('name', 'person', null, ['player', 'dog']) }
  ],
  boxes: w => boxes(w, ['string', 'number', 'number', 'boolean'], () => [['let', 'f', 'let']], [semi]),
  mixer: () => sums(note, [['/', 's', 'divDec'], ['Math.floor', 'f', 'floorFn'], ['5', 'v', 'num'], note]),
  doors: () => [...java.doors().slice(0, 3), { parts: [gte, ['>', 's', 'gt'], ['===', 's', 'eqq'], ['!==', 's', 'neq']] }, java.doors()[4]],
  rail: () => [
    { parts: [['for', 'f', 'for'], ['let i = 0', 'v', 'start'], ['i < 3', 'v', 'until'], ['i++', 'v', 'step'], ['{ }', 's', 'repeat']], also: named('loop', 'i', 'dog') },
    java.rail()[1], { parts: [['let', 'f', 'let'], i, ['++', 's', 'plusOne'], semi] }, java.rail()[3]
  ],
  shelf: () => [
    { parts: [['let', 'f', 'let'], ['nums', 'n', 'listName'], is, ['[ ]', 's', 'listBox'], [',', 's', 'comma']], also: variable('nums', 'nums', null, ['n', 'dog']) },
    { parts: [['nums', 'n', 'listName'], ['[0]', 's', 'idx0'], ['[2]', 's', 'idx2']] },
    java.shelf()[2],
    { parts: [['for', 'f', 'for'], ['x', 'n', 'item'], ['of', 'f', 'inEach'], ['nums', 'n', 'listName'], ['{ }', 's', 'repeat']], also: named('item', 'x', 'num') }
  ],
  machine: (w, d) => [
    { parts: [['function', 'f', 'fnWord'], [w.twice, 'n', 'fnName'], ['n', 'n', 'param'], ret, ['{ }', 's', 'fnBox']], also: named('fn', w.twice, ['x', 'dog'], [d.defs[0]]) },
    { parts: [[w.twice, 'n', 'fnName'], ['( )', 's', 'paramBox'], ['n', 'n', 'param']], also: named('param', 'n', ['num', 'dog'], [d.defs[0]]) },
    java.machine(w, d)[2], java.machine(w, d)[3]
  ],
  blueprint: w => [
    java.blueprint(w)[0],
    { parts: [['name', 'n', 'attr'], ['battery', 'n', 'attr'], semi], also: named('attr', 'name', ['label', 'dog'], ['class Robot { name; }']) },
    { parts: [['constructor', 'f', 'ctorWord'], ['n', 'v', 'param'], ['this', 'f', 'self'], ['name', 'n', 'attrUse'], is] },
    { parts: [[w.greet, 'n', 'methodName'], ['( )', 's', 'noParam'], ['this', 'f', 'self'], ['console.log', 'f', 'print']], also: named('fn', w.greet, 'dog', [`${w.greet}() { console.log(this.name); }`]) },
    { parts: [['a', 'n', 'objName'], ['new', 'f', 'new'], ['Robot', 'n', 'classUse'], ['"Byte"', 'v', 'toCtor']], also: variable('a', 'robot', ['let a = new Robot("Byte");'], ['robot1', 'dog']) }
  ],
  vault: () => [
    { parts: [['#', 'f', 'hash'], ['battery', 'n', 'attr'], is, ['50', 'v', 'vInt', 'number']] },
    { parts: [['walk', 'n', 'methodName'], ['( )', 's', 'noParam'], block] },
    { parts: [['getBattery', 'n', 'getName'], ret, ['this', 'f', 'self'], ['#battery', 'n', 'attrUse']] },
    { parts: [['setBattery', 'n', 'setName'], ['b', 'v', 'param'], ['if', 'f', 'check'], ['&&', 's', 'and'], ['this.#battery = b', 'v', 'store']] }
  ],
  family: () => [
    java.family()[0],
    { parts: [['constructor', 'f', 'ctorWord'], ['super', 'f', 'super'], ['n', 'v', 'came']] },
    { parts: [['act', 'n', 'sameName'], ['( )', 's', 'noParam'], ret] },
    { parts: [['r', 'n', 'objName'], ['new', 'f', 'new'], ['Dancer', 'n', 'realType'], ['act', 'n', 'callMethod']] }
  ]
};
const def = ['def', 'f', 'def'], self = ['self', 'f', 'self'], body = ['...', 'v', 'indent'];
const python = {
  sign: w => [
    { parts: [['print', 'f', 'print'], ['( )', 's', 'printBox'], [`"${w.hello}"`, 'v', 'text']] },
    java.sign(w)[1],
    { parts: [['#', 'f', 'comment'], [w.greetNote, 'v', 'note']] },
    { parts: [['name', 'n', 'varName'], is, ['input', 'f', 'waitLine'], ['( )', 's', 'argBox']], also: variable('name', 'person', null, ['player', 'dog']) }
  ],
  boxes: w => boxes(w, ['str', 'int', 'float', 'bool'], () => [], []),
  mixer: () => sums(hash, [['/', 's', 'divDec'], ['//', 's', 'floor'], ['5', 'v', 'num'], hash]),
  doors: () => [
    { parts: [['if', 'f', 'if'], age, gte, ['18', 'v', 'num'], colon, body] },
    { parts: [['elif', 'f', 'elseIf'], age, gte, ['13', 'v', 'num'], colon, body] },
    { parts: [['else', 'f', 'else'], colon, body] },
    java.doors()[3],
    { parts: [['and', 'f', 'and'], ['or', 'f', 'or'], ['not', 'f', 'not']] }
  ],
  rail: () => [
    { parts: [['for', 'f', 'for'], i, ['in', 'f', 'inEach'], ['range(3)', 'v', 'range3'], colon], also: named('loop', 'i', 'dog') },
    { parts: [['range', 'f', 'range'], ['0', 'v', 'start'], ['3', 'v', 'stop'], ['1', 'v', 'step']] },
    { parts: [i, ['+=', 's', 'plusEq'], ['1', 'v', 'step']] },
    { parts: [['while', 'f', 'while'], ['i < 3', 'v', 'until'], colon, ['i += 1', 'v', 'mustChange']] }
  ],
  shelf: () => [
    { parts: [['nums', 'n', 'listName'], is, ['[ ]', 's', 'listBox'], [',', 's', 'comma']], also: variable('nums', 'nums', null, ['n', 'dog']) },
    javascript.shelf()[1],
    { parts: [['len', 'f', 'length'], ['nums', 'n', 'listName'], ['3', 'v', 'howMany']] },
    { parts: [['for', 'f', 'for'], ['x', 'n', 'item'], ['in', 'f', 'inEach'], ['nums', 'n', 'listName'], colon], also: named('item', 'x', 'num') }
  ],
  machine: (w, d) => [
    { parts: [def, [w.twice, 'n', 'fnName'], ['n', 'n', 'param'], colon, ret], also: named('fn', w.twice, ['x', 'dog'], [d.defs[0]]) },
    { parts: [[w.twice, 'n', 'fnName'], ['( )', 's', 'paramBox'], ['n', 'n', 'param']], also: named('param', 'n', ['num', 'dog'], [d.defs[0]]) },
    { parts: [ret, ['n * 2', 'v', 'result']] },
    java.machine(w, d)[3]
  ],
  blueprint: w => [
    { parts: [['class', 'f', 'class'], ['Robot', 'n', 'className'], colon, body], also: named('class', 'Robot', ['Machine', 'Dog'], ['class Robot: pass']) },
    { parts: [def, ['__init__', 'f', 'ctorWord'], self, ['n', 'v', 'param'], ['self.name', 'n', 'attrUse']] },
    { parts: [self, ['name', 'n', 'attr'], ['battery', 'n', 'attr'], is], also: named('attr', 'name', ['label', 'dog'], ['def __init__(self, n): self.name = n']) },
    { parts: [def, [w.greet, 'n', 'methodName'], self, ['print', 'f', 'print']], also: named('fn', w.greet, 'dog', [`def ${w.greet}(self): print(self.name)`]) },
    { parts: [['a', 'n', 'objName'], is, ['Robot', 'n', 'classCall'], ['"Byte"', 'v', 'toCtor']], also: variable('a', 'robot', ['a = Robot("Byte")'], ['robot1', 'dog']) }
  ],
  vault: () => [
    { parts: [self, ['__battery', 'n', 'hiddenName'], is, ['50', 'v', 'vInt', 'int']] },
    { parts: [def, ['walk', 'n', 'methodName'], self, body] },
    { parts: [def, ['get_battery', 'n', 'getName'], self, ret, ['self.__battery', 'n', 'attrUse']] },
    { parts: [['set_battery', 'n', 'setName'], ['b', 'v', 'param'], ['if', 'f', 'check'], ['<=', 's', 'lte'], ['self.__battery = b', 'v', 'store']] }
  ],
  family: () => [
    { parts: [['class', 'f', 'class'], ['Dancer', 'n', 'child'], ['(Robot)', 'n', 'parent'], ['pass', 'f', 'pass']], also: named('class', 'Dancer', ['Performer', 'Dog']) },
    { parts: [['__init__', 'f', 'ctorWord'], ['super()', 'f', 'super'], ['n', 'v', 'came']] },
    { parts: [def, ['act', 'n', 'sameName'], self, ret] },
    { parts: [['r', 'n', 'objName'], ['Dancer', 'n', 'realType'], ['act', 'n', 'callMethod']] }
  ]
};
const wrapSums = l => ({ ...l, mixer: () => l.mixer().map(parts => ({ parts })) });
export const LESSONS = { java: wrapSums(java), javascript: wrapSums(javascript), python: wrapSums(python) };
/** Ang code ng card: laging nasa learn, maliban sa Level 2 na galing sa mga kahon. */
export const cardCode = (d, k) => d.learn ? d.learn[k].code : [d.line(d.names[k], d.values[k])];

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), edge = s => `${/^\w/.test(s) ? '(?<!\\w)' : ''}${esc(s)}${/\w$/.test(s) ? '(?!\\w)' : ''}`;
export const rename = (lines, from, to) => lines.map(l => l.replace(new RegExp(edge(from), 'g'), () => to));
/** Mga bersyon ng code sa pahinang "Ikaw ang bahala": una ang malinaw, kasunod ang iba pa. */
export const versions = (also, code) => [also.from, ...also.to].map(n => rename(also.code ?? code, also.from, n));
/** Mga sagot na nasa comment lang makikita, gaya ng // true. */
const IN_NOTE = ['goOn', 'stopNow', 'howMany'];
/** Hatiin ang linya ayon sa bahagi: [[text, uri o null]]. Hindi kinukulayan ang comment (c), maliban sa sagot na ipinapaliwanag. */
export function spans(line, parts) {
  const cut = line.search(/ {2,}(\/\/|#) /), out = [];
  const paint = (code, list, plain) => {
    const all = list.flatMap(([tok, kind]) => (/^\S \S$/.test(tok) ? tok.split(' ') : [tok]).map(s => [s, kind, new RegExp(edge(s), 'y')])).sort((a, b) => b[0].length - a[0].length);
    const add = (s, k) => { if (out.at(-1)?.[1] === k) out.at(-1)[0] += s; else out.push([s, k]); };
    for (let p = 0; p < code.length;) { const hit = all.find(x => { x[2].lastIndex = p; return x[2].test(code); }); if (hit) { add(hit[0], hit[1]); p += hit[0].length; } else add(code[p++], plain); }
  };
  paint(cut < 0 ? line : line.slice(0, cut), parts, null); if (cut >= 0) paint(line.slice(cut), parts.filter(x => IN_NOTE.includes(x[2])), 'c');
  return out;
}
