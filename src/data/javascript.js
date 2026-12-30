export default {
  id: 'javascript', name: 'JavaScript', color: '#ffc93c', sample: 'let name = "Ana";',
  boxes: w => ({
    names: ['let name', 'let age', 'let grade', `let ${w.passed}`],
    values: ['"Ana"', '18', '95.5', 'true'],
    line: (box, v) => `${box} = ${v};`,
    print: ['console.log(name, age + 1, grade + 1);'],
    reject: () => null,
    output(slot) {
      const v = slot.map(i => ['Ana', 18, 95.5, true][i]);
      return [v[0], v[1] + 1, v[2] + 1].join(' ');
    },
    fix: {
      options: [`let ${w.allowance} = "50";`, `let ${w.allowance} = '50';`, `let ${w.allowance} = 50;`],
      results: ['5020', '5020', '70'],
      rest: [`let ${w.extra} = 20;`, `console.log(${w.allowance} + ${w.extra});`],
      correct: 2
    }
  }),
  sign: w => ({
    learn: [
      { label: 'console.log', code: [`console.log("${w.hello}");`] },
      { label: '" "', code: [`"${w.hello}"`] },
      { label: '//', code: [`// ${w.greetNote}`] },
      { label: 'prompt', code: ['let name = prompt();'] }
    ],
    setup: [],
    lines: [`console.log("${w.askName}");`, 'let name = prompt();', `console.log("${w.iAm}" + name);`],
    /** Tumatakbo muna ang JavaScript hanggang sa linyang may mali. */
    run(order) {
      const out = []; let named = false;
      for (const i of order) {
        if (i === 1) named = true;
        else if (i === 0) out.push(w.askName);
        else if (named) out.push(`${w.iAm}Ana`);
        else return { out: [...out, "ReferenceError: Cannot access 'name' before initialization"].join(' | '), why: 'early' };
      }
      return { out: out.join(' | '), why: order[0] === 0 ? null : 'silent' };
    },
    fix: {
      before: [`// ${w.greetNote}`],
      options: [`console.log(${w.hello});`, `console.log("${w.hello});`, `console.log("${w.hello}");`],
      results: [`ReferenceError: ${w.hello} is not defined`, 'SyntaxError: Invalid or unexpected token', w.hello],
      rest: [], correct: 2
    }
  }),
  mixer: w => ({
    learn: [
      { label: '+ -', code: ['5 + 2   // 7', '5 - 2   // 3'] },
      { label: '*', code: ['5 * 2   // 10'] },
      { label: '/', code: ['5 / 2               // 2.5', 'Math.floor(5 / 2)   // 2'] },
      { label: '%', code: ['5 % 2   // 1'] },
      { label: '( )', code: ['1 + 2 * 3     // 7', '(1 + 2) * 3   // 9'] }
    ],
    ops: ['/', '%', '*', '+'],
    names: [w.each, w.left, w.cost, w.total],
    line: (n, op) => `let ${n} = 17 ${op} 5;`,
    calc: v => [3.4, 2, 85, 22][v],
    goals: [3.4, 2, 85, 22],
    fix: {
      options: ['let average = 80 + 90 / 2;', 'let average = 80 + (90 / 2);', 'let average = (80 + 90) / 2;'],
      results: ['125', '125', '85'],
      rest: ['console.log(average);'], correct: 2
    }
  }),
  doors: w => ({
    learn: [
      { label: 'if', code: ['if (age >= 18) { ... }'] },
      { label: 'else if', code: ['else if (age >= 13) { ... }'] },
      { label: 'else', code: ['else { ... }'] },
      { label: '> === !==', code: ['18 >= 18    // true', '18 > 18     // false', '18 === 18   // true', '18 !== 18   // false'] },
      { label: '&& || !', code: ['true && false   // false', 'true || false   // true', '!true           // false'] }
    ],
    ages: [8, 13, 18, 40],
    names: [w.adult, w.teen, w.child],
    keywords: ['age >= 18', 'age >= 13', 'else'],
    code: ['if (age >= 18) {', `    ${w.door} = "${w.adult}";`, '} else if (age >= 13) {', `    ${w.door} = "${w.teen}";`, '} else {', `    ${w.door} = "${w.child}";`, '}'],
    hi: [0, 2, 4],
    door: age => age >= 18 ? 0 : age >= 13 ? 1 : 2,
    trace: age => [`${age} >= 18: ${age >= 18}`, ...(age >= 18 ? [] : [`${age} >= 13: ${age >= 13}`])].join(' | '),
    fix: {
      before: ['let age = 18;', `let ${w.ticket} = true;`],
      options: [`if (age > 18 && ${w.ticket}) {`, `if (age < 18 && ${w.ticket}) {`, `if (age >= 18 && ${w.ticket}) {`],
      results: [w.denied, w.denied, w.enter],
      rest: [`    console.log("${w.enter}");`, '} else {', `    console.log("${w.denied}");`, '}'], correct: 2
    }
  }),
  rail: w => ({
    learn: [
      { label: 'for', code: ['for (let i = 0; i < 3; i++) {', '    console.log(i);', '}'] },
      { label: 'i < 3', code: ['0 < 3   // true', '2 < 3   // true', '3 < 3   // false'] },
      { label: 'i++', code: ['let i = 0;', 'i++;   // i = 1'] },
      { label: 'while', code: ['while (i < 3) {', '    i++;', '}'] }
    ],
    parts: ['let i = 0', 'i < 5', 'i++', 'i--'],
    fits: [0, 1, 2, 2],
    code: p => [`for (${p[0]}; ${p[1]}; ${p[2]}) {`, `    console.log("${w.box} " + i);`, '}'],
    run(slot) {
      const say = a => a.map(i => `${w.box} ${i}`).join(' | ');
      return slot[2] === 3 ? { endless: true, out: say([0, -1, -2]) + ' | ...' } : { count: 5, out: say([0, 1, 2, 3, 4]) };
    },
    fix: {
      before: ['let i = 0;'],
      options: ['while (i <= 5) {', 'while (i < 4) {', 'while (i < 5) {'],
      results: ['0 | 1 | 2 | 3 | 4 | 5', '0 | 1 | 2 | 3', '0 | 1 | 2 | 3 | 4'],
      rest: ['    console.log(i);', '    i++;', '}'], correct: 2
    }
  }),
  shelf: w => {
    const items = [w.fruit0, w.fruit1, w.fruit2, w.fruit3], orders = [2, 0, 3, 1];
    return {
      items, orders,
      learn: [
        { label: '[ , ]', code: ['let nums = [7, 8, 9];'] },
        { label: '[0]', code: ['let nums = [7, 8, 9];', 'nums[0]   // 7', 'nums[2]   // 9'] },
        { label: '.length', code: ['let nums = [7, 8, 9];', 'nums.length   // 3'] },
        { label: 'for of', code: ['for (let x of nums) {', '    console.log(x);', '}'] }
      ],
      setup: [`let ${w.fruits} =`, `    [${items.map(s => `"${s}"`).join(', ')}];`],
      at: i => `${w.fruits}[${i}]`,
      line: i => `console.log(${w.fruits}[${i}]);`,
      /** Walang error sa JavaScript kapag lumampas: undefined lang ang lalabas. */
      run(slot) {
        const over = slot.findIndex(v => v > 3), out = slot.map(v => items[v] ?? 'undefined').join(' | ');
        return over >= 0 ? { bad: over, crash: true, out } : { bad: slot.findIndex((v, i) => v !== orders[i]), out };
      },
      fix: {
        before: ['let names = ["Ana", "Ben", "Carlo"];'],
        options: ['console.log(names[3]);', 'console.log(names[names.length]);', 'console.log(names[names.length - 1]);'],
        results: ['undefined', 'undefined', 'Carlo'],
        rest: [], correct: 2
      }
    };
  },
  machine: w => ({
    learn: [
      { label: w.twice, code: [`function ${w.twice}(n) {`, '    return n * 2;', '}'] },
      { label: '(n)', code: [`function ${w.twice}(n)`] },
      { label: 'return', code: ['return n * 2;'] },
      { label: `${w.twice}(4)`, code: [`${w.twice}(4)    // 8`, `${w.twice}(10)   // 20`] }
    ],
    names: [w.twice, w.addOne, w.square],
    defs: [`function ${w.twice}(n) { return n * 2; }`, `function ${w.addOne}(n) { return n + 1; }`, `function ${w.square}(n) { return n * n; }`],
    calls: (m1, m2) => [`let a = ${m1}(3);`, `let b = ${m2}(a);`],
    apply: (m, n) => [n * 2, n + 1, n * n][m],
    fix: {
      before: [`function ${w.minus}(a, b) {`, '    return a - b;', '}'],
      options: [`let ${w.change} = ${w.minus}(30, 100);`, `let ${w.change} = ${w.minus}(100, 100);`, `let ${w.change} = ${w.minus}(100, 30);`],
      results: ['-70', '0', '70'],
      rest: [`console.log(${w.change});`], correct: 2
    }
  }),
  factory: w => ({
    rounds: [
      { before: [], options: ['let age = "15";', "let age = '15';", 'let age = 15;'], rest: ['console.log(age + 1);'], correct: 2, results: ['151', '151', '16'] },
      // Sa JavaScript, tumatakbo ang if (score = 75) at laging true. Kaya 70 ang score dito.
      { before: ['let score = 70;'], options: ['if (score = 75) {', 'if (score <= 75) {', 'if (score >= 75) {'], correct: 2,
        rest: [`    console.log("${w.pass}");`, '} else {', `    console.log("${w.fail}");`, '}'], results: [w.pass, w.pass, w.fail] },
      { before: [], options: ['for (let i = 1; i < 3; i++) {', 'for (let i = 1; i > 3; i++) {', 'for (let i = 1; i <= 3; i++) {'], rest: ['    console.log(i);', '}'], correct: 2,
        results: ['1 | 2', '', '1 | 2 | 3'] },
      { before: [`let ${w.allowance} = [50, 20, 30];`], options: [`let ${w.first} = ${w.allowance}[1];`, `let ${w.first} = ${w.allowance}[3];`, `let ${w.first} = ${w.allowance}[0];`], rest: [`console.log(${w.first});`], correct: 2,
        results: ['20', 'undefined', '50'] }
    ]
  }),
  blueprint: w => ({
    learn: [
      { label: 'class', code: ['class Robot {', '    ...', '}'] },
      { label: 'name;', code: ['class Robot {', '    name;', '    battery;', '}'] },
      { label: 'constructor', code: ['constructor(n) {', '    this.name = n;', '}'] },
      { label: `${w.greet}( )`, code: [`${w.greet}() {`, '    console.log(this.name);', '}'] },
      { label: 'new', code: ['let a = new Robot("Byte");', 'let b = new Robot("Bit");'] }
    ],
    parts: ['name;', 'constructor(n)', `${w.greet}()`, 'new Robot("Byte")'],
    code: has => ['class Robot {', has[0] ? '    name;' : '    // 1', has[1] ? '    constructor(n) { this.name = n; }' : '    // 2', has[2] ? `    ${w.greet}() { console.log(this.name); }` : '    // 3', '}', has[3] ? 'let r = new Robot("Byte");' : '// 4', `r.${w.greet}();`],
    out: 'Byte',
    fix: {
      before: ['// constructor(name, color)'],
      options: [`let r = new Robot("${w.red}", "Byte");`, 'let r = new Robot("Byte");', `let r = new Robot("Byte", "${w.red}");`],
      results: [`${w.red} Byte`, 'Byte undefined', `Byte ${w.red}`],
      rest: ['console.log(r.name, r.color);'], correct: 2
    }
  }),
  vault: () => {
    const tails = ['battery = 50;', 'pin = "1234";', 'getBattery() { return this.#battery; }', 'setBattery(b) { this.#battery = b; }'], place = [0, 0, 1, 1];
    return {
      members: ['battery', 'pin', 'getBattery()', 'setBattery(b)'], place, bins: ['# private', 'public'],
      learn: [
        { label: '#', code: ['#battery = 50;'] },
        { label: 'public', code: ['walk() { ... }'] },
        { label: 'get', code: ['getBattery() {', '    return this.#battery;', '}'] },
        { label: 'set', code: ['setBattery(b) {', '    if (b >= 0 && b <= 100) this.#battery = b;', '}'] }
      ],
      code: has => ['class Robot {', ...tails.map((s, i) => `    ${has[i] ? ['#', ''][place[i]] : '_____ '}${s}`), '}'],
      fix: {
        before: ['// #battery = 50;', 'let r = new Robot();'],
        options: ['r.battery = 100;', 'r.#battery = 100;', 'r.setBattery(100);'],
        results: ['50', "SyntaxError: Private field '#battery' must be declared in an enclosing class", '100'],
        rest: ['console.log(r.getBattery());'], correct: 2
      }
    };
  },
  family: w => ({
    learn: [
      { label: 'extends', code: ['class Dancer extends Robot { }'] },
      { label: 'super', code: ['constructor(n) {', '    super(n);', '}'] },
      { label: 'act( )', code: [`act() { return "${w.dance}"; }`] },
      { label: 'r.act( )', code: ['let r = new Dancer();', `r.act()   // ${w.dance}`] }
    ],
    classes: ['Robot', 'Dancer', 'Guard'],
    code: ['class Robot { act() { return "Beep"; } }', 'class Dancer extends Robot {', `    act() { return "${w.dance}"; }`, '}', 'class Guard extends Robot { }'],
    hi: [0, 2, 4],
    answers: ['Beep', w.dance, 'Beep', 'Error'],
    says: ['Beep', w.dance, 'Beep'],
    fix: {
      before: ['class Robot { act() { return "Beep"; } }'],
      options: ['class Chef {', 'class Chef inherits Robot {', 'class Chef extends Robot {'],
      results: ['TypeError: r.act is not a function', "SyntaxError: Unexpected identifier 'inherits'", `Beep ${w.cook}`],
      rest: [`    cook() { return "${w.cook}"; }`, '}', 'let r = new Chef();', 'console.log(r.act(), r.cook());'], correct: 2
    }
  })
};
