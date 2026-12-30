// Laman ng Java. Ang w ay mga salitang nakadepende sa Tagalog o English.
const TYPES = ['String', 'int', 'double', 'boolean'];
export default {
  id: 'java', name: 'Java', color: '#e4572e', sample: 'String name = "Ana";',
  boxes: w => ({
    names: ['String name', 'int age', 'double grade', `boolean ${w.passed}`],
    values: ['"Ana"', '18', '95.5', 'true'],
    line: (box, v) => `${box} = ${v};`,
    print: ['System.out.println(name);', 'System.out.println(age + 1);'],
    /** null kung tanggap ng compiler, o ang totoong error ng javac */
    reject(v, box) {
      if (v === box || (v === 1 && box === 2)) return null; // tanggap ng double ang int
      if (v === 2 && box === 1) return 'error: incompatible types: possible lossy conversion from double to int';
      return `error: incompatible types: ${TYPES[v]} cannot be converted to ${TYPES[box]}`;
    },
    output: () => 'Ana | 19',
    fix: {
      options: [`String ${w.allowance} = "50";`, `int ${w.allowance} = "50";`, `int ${w.allowance} = 50;`],
      results: ['5020', 'error: incompatible types: String cannot be converted to int', '70'],
      rest: [`int ${w.extra} = 20;`, `System.out.println(${w.allowance} + ${w.extra});`],
      correct: 2
    }
  }),
  sign: w => ({
    learn: [
      { label: 'println', code: [`System.out.println("${w.hello}");`] },
      { label: '" "', code: [`"${w.hello}"`] },
      { label: '//', code: [`// ${w.greetNote}`] },
      { label: 'nextLine', code: ['Scanner in = new Scanner(System.in);', 'String name = in.nextLine();'] }
    ],
    setup: ['Scanner in = new Scanner(System.in);'],
    lines: [`System.out.println("${w.askName}");`, 'String name = in.nextLine();', `System.out.println("${w.iAm}" + name);`],
    /** Ana ang sagot ng player. order: ayos ng lines. why: dahilan kung mali */
    run(order) {
      if (order.indexOf(2) < order.indexOf(1)) return { out: 'error: cannot find symbol', why: 'early' };
      const shown = [w.askName, null, `${w.iAm}Ana`];
      return { out: order.map(i => shown[i]).filter(Boolean).join(' | '), why: order[0] === 0 ? null : 'silent' };
    },
    fix: {
      before: [`// ${w.greetNote}`],
      options: [`System.out.println(${w.hello});`, `System.out.println("${w.hello});`, `System.out.println("${w.hello}");`],
      results: ['error: cannot find symbol', 'error: unclosed string literal', w.hello],
      rest: [], correct: 2
    }
  }),
  mixer: w => ({
    learn: [
      { label: '+ -', code: ['5 + 2   // 7', '5 - 2   // 3'] },
      { label: '*', code: ['5 * 2   // 10'] },
      { label: '/', code: ['5 / 2     // 2', '5.0 / 2   // 2.5'] },
      { label: '%', code: ['5 % 2   // 1'] },
      { label: '( )', code: ['1 + 2 * 3     // 7', '(1 + 2) * 3   // 9'] }
    ],
    ops: ['/', '%', '*', '+'],
    names: [w.each, w.left, w.cost, w.total],
    line: (n, op) => `int ${n} = 17 ${op} 5;`,
    calc: v => [3, 2, 85, 22][v],
    goals: [3, 2, 85, 22],
    fix: {
      options: ['int average = 80 + 90 / 2;', 'int average = 80 + (90 / 2);', 'int average = (80 + 90) / 2;'],
      results: ['125', '125', '85'],
      rest: ['System.out.println(average);'], correct: 2
    }
  }),
  doors: w => ({
    learn: [
      { label: 'if', code: ['if (age >= 18) { ... }'] },
      { label: 'else if', code: ['else if (age >= 13) { ... }'] },
      { label: 'else', code: ['else { ... }'] },
      { label: '> == !=', code: ['18 >= 18   // true', '18 > 18    // false', '18 == 18   // true', '18 != 18   // false'] },
      { label: '&& || !', code: ['true && false   // false', 'true || false   // true', '!true           // false'] }
    ],
    ages: [8, 13, 18, 40],
    names: [w.adult, w.teen, w.child],
    keywords: ['age >= 18', 'age >= 13', 'else'],
    code: ['if (age >= 18) {', `    ${w.door} = "${w.adult}";`, '} else if (age >= 13) {', `    ${w.door} = "${w.teen}";`, '} else {', `    ${w.door} = "${w.child}";`, '}'],
    hi: [0, 2, 4],
    door: age => age >= 18 ? 0 : age >= 13 ? 1 : 2,
    /** ang bawat condition na sinubukan ng Java, sunod-sunod */
    trace: age => [`${age} >= 18: ${age >= 18}`, ...(age >= 18 ? [] : [`${age} >= 13: ${age >= 13}`])].join(' | '),
    fix: {
      before: ['int age = 18;', `boolean ${w.ticket} = true;`],
      options: [`if (age > 18 && ${w.ticket}) {`, `if (age < 18 && ${w.ticket}) {`, `if (age >= 18 && ${w.ticket}) {`],
      results: [w.denied, w.denied, w.enter],
      rest: [`    System.out.println("${w.enter}");`, '} else {', `    System.out.println("${w.denied}");`, '}'], correct: 2
    }
  }),
  rail: w => ({
    learn: [
      { label: 'for', code: ['for (int i = 0; i < 3; i++) {', '    System.out.println(i);', '}'] },
      { label: 'i < 3', code: ['0 < 3   // true', '2 < 3   // true', '3 < 3   // false'] },
      { label: 'i++', code: ['int i = 0;', 'i++;   // i = 1'] },
      { label: 'while', code: ['while (i < 3) {', '    i++;', '}'] }
    ],
    parts: ['int i = 0', 'i < 5', 'i++', 'i--'],
    fits: [0, 1, 2, 2], // kung saang bahagi ng for puwede ang bawat isa
    code: p => [`for (${p[0]}; ${p[1]}; ${p[2]}) {`, `    System.out.println("${w.box} " + i);`, '}'],
    run(slot) {
      const say = a => a.map(i => `${w.box} ${i}`).join(' | ');
      return slot[2] === 3 ? { endless: true, out: say([0, -1, -2]) + ' | ...' } : { count: 5, out: say([0, 1, 2, 3, 4]) };
    },
    fix: {
      before: ['int i = 0;'],
      options: ['while (i <= 5) {', 'while (i < 4) {', 'while (i < 5) {'],
      results: ['0 1 2 3 4 5', '0 1 2 3', '0 1 2 3 4'],
      rest: ['    System.out.print(i + " ");', '    i++;', '}'], correct: 2
    }
  }),
  shelf: w => {
    const items = [w.fruit0, w.fruit1, w.fruit2, w.fruit3], orders = [2, 0, 3, 1];
    return {
      items, orders,
      learn: [
        { label: '{ , }', code: ['int[] nums = {7, 8, 9};'] },
        { label: '[0]', code: ['int[] nums = {7, 8, 9};', 'nums[0]   // 7', 'nums[2]   // 9'] },
        { label: '.length', code: ['int[] nums = {7, 8, 9};', 'nums.length   // 3'] },
        { label: '[i]', code: ['for (int i = 0; i < nums.length; i++) {', '    System.out.println(nums[i]);', '}'] }
      ],
      setup: [`String[] ${w.fruits} =`, `    {${items.map(s => `"${s}"`).join(', ')}};`],
      at: i => `${w.fruits}[${i}]`,
      line: i => `System.out.println(${w.fruits}[${i}]);`,
      /** bad: unang maling linya (-1 kung wala). crash: lumampas sa listahan */
      run(slot) {
        const over = slot.findIndex(v => v > 3);
        if (over >= 0) return { bad: over, crash: true, out: 'ArrayIndexOutOfBoundsException: Index 4 out of bounds for length 4' };
        return { bad: slot.findIndex((v, i) => v !== orders[i]), out: slot.map(v => items[v]).join(' | ') };
      },
      fix: {
        before: ['String[] names = {"Ana", "Ben", "Carlo"};'],
        options: ['System.out.println(names[3]);', 'System.out.println(names[names.length]);', 'System.out.println(names[names.length - 1]);'],
        results: ['ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3', 'ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3', 'Carlo'],
        rest: [], correct: 2
      }
    };
  },
  machine: w => ({
    learn: [
      { label: w.twice, code: [`static int ${w.twice}(int n) {`, '    return n * 2;', '}'] },
      { label: '(int n)', code: [`static int ${w.twice}(int n)`] },
      { label: 'return', code: ['return n * 2;'] },
      { label: `${w.twice}(4)`, code: [`${w.twice}(4)    // 8`, `${w.twice}(10)   // 20`] }
    ],
    names: [w.twice, w.addOne, w.square],
    defs: [`static int ${w.twice}(int n) { return n * 2; }`, `static int ${w.addOne}(int n) { return n + 1; }`, `static int ${w.square}(int n) { return n * n; }`],
    calls: (m1, m2) => [`int a = ${m1}(3);`, `int b = ${m2}(a);`],
    apply: (m, n) => [n * 2, n + 1, n * n][m],
    fix: {
      before: [`static int ${w.minus}(int a, int b) {`, '    return a - b;', '}'],
      options: [`int ${w.change} = ${w.minus}(30, 100);`, `int ${w.change} = ${w.minus}(100, 100);`, `int ${w.change} = ${w.minus}(100, 30);`],
      results: ['-70', '0', '70'],
      rest: [`System.out.println(${w.change});`], correct: 2
    }
  }),
  factory: w => ({
    rounds: [
      { before: [], options: ['int age = "15";', 'String age = 15;', 'int age = 15;'], rest: ['System.out.println(age + 1);'], correct: 2,
        results: ['error: incompatible types: String cannot be converted to int', 'error: incompatible types: int cannot be converted to String', '16'] },
      { before: ['int score = 75;'], options: ['if (score = 75) {', 'if (score > 75) {', 'if (score >= 75) {'], correct: 2,
        rest: [`    System.out.println("${w.pass}");`, '} else {', `    System.out.println("${w.fail}");`, '}'],
        results: ['error: incompatible types: int cannot be converted to boolean', w.fail, w.pass] },
      { before: [], options: ['for (int i = 1; i < 3; i++) {', 'for (int i = 1; i > 3; i++) {', 'for (int i = 1; i <= 3; i++) {'], rest: ['    System.out.print(i + " ");', '}'], correct: 2,
        results: ['1 2', '', '1 2 3'] },
      { before: [`int[] ${w.allowance} = {50, 20, 30};`], options: [`int ${w.first} = ${w.allowance}[1];`, `int ${w.first} = ${w.allowance}[3];`, `int ${w.first} = ${w.allowance}[0];`], rest: [`System.out.println(${w.first});`], correct: 2,
        results: ['20', 'ArrayIndexOutOfBoundsException: Index 3 out of bounds for length 3', '50'] }
    ]
  }),
  blueprint: w => ({
    learn: [
      { label: 'class', code: ['class Robot {', '    ...', '}'] },
      { label: 'String name;', code: ['class Robot {', '    String name;', '    int battery;', '}'] },
      { label: 'Robot( )', code: ['Robot(String n) {', '    name = n;', '}'] },
      { label: `${w.greet}( )`, code: [`void ${w.greet}() {`, '    System.out.println(name);', '}'] },
      { label: 'new', code: ['Robot a = new Robot("Byte");', 'Robot b = new Robot("Bit");'] }
    ],
    parts: ['String name;', 'Robot(String n)', `void ${w.greet}()`, 'new Robot("Byte")'],
    /** has[i]: nailagay na ba ang parts[i] */
    code: has => ['class Robot {', has[0] ? '    String name;' : '    // 1', has[1] ? '    Robot(String n) { name = n; }' : '    // 2', has[2] ? `    void ${w.greet}() { System.out.println(name); }` : '    // 3', '}', has[3] ? 'Robot r = new Robot("Byte");' : '// 4', `r.${w.greet}();`],
    out: 'Byte',
    fix: {
      before: ['// Robot(String name, String color)'],
      options: [`Robot r = new Robot("${w.red}", "Byte");`, 'Robot r = new Robot("Byte");', `Robot r = new Robot("Byte", "${w.red}");`],
      results: [w.red, 'error: constructor Robot in class Robot cannot be applied to given types;', 'Byte'],
      rest: ['System.out.println(r.name);'], correct: 2
    }
  }),
  vault: () => {
    const members = ['int battery', 'String pin', 'getBattery()', 'setBattery(int b)'];
    const tails = ['int battery = 50;', 'String pin = "1234";', 'int getBattery() { return battery; }', 'void setBattery(int b) { battery = b; }'], place = [0, 0, 1, 1];
    return {
      members, place, // 0 = private, 1 = public
      learn: [
        { label: 'private', code: ['private int battery = 50;'] },
        { label: 'public', code: ['public void walk() { ... }'] },
        { label: 'get', code: ['public int getBattery() {', '    return battery;', '}'] },
        { label: 'set', code: ['public void setBattery(int b) {', '    if (b >= 0 && b <= 100) battery = b;', '}'] }
      ],
      code: has => ['class Robot {', ...tails.map((s, i) => `    ${has[i] ? ['private', 'public'][place[i]] : '_____'} ${s}`), '}'],
      fix: {
        before: ['// private int battery;', 'Robot r = new Robot();'],
        options: ['r.battery = 100;', 'r.getBattery() = 100;', 'r.setBattery(100);'],
        results: ['error: battery has private access in Robot', 'error: unexpected type', '100'],
        rest: ['System.out.println(r.getBattery());'], correct: 2
      }
    };
  },
  family: w => ({
    learn: [
      { label: 'extends', code: ['class Dancer extends Robot { }'] },
      { label: 'super', code: ['Dancer(String n) {', '    super(n);', '}'] },
      { label: '@Override', code: ['@Override', `String act() { return "${w.dance}"; }`] },
      { label: 'Robot r =', code: ['Robot r = new Dancer();', `r.act()   // ${w.dance}`] }
    ],
    classes: ['Robot', 'Dancer', 'Guard'],
    code: ['class Robot { String act() { return "Beep"; } }', 'class Dancer extends Robot {', `    String act() { return "${w.dance}"; }`, '}', 'class Guard extends Robot { }'],
    hi: [0, 2, 4],
    answers: ['Beep', w.dance, 'Beep', 'Error'],
    says: ['Beep', w.dance, 'Beep'],
    fix: {
      options: ['class Chef {', 'class Chef inherits Robot {', 'class Chef extends Robot {'],
      results: ['error: incompatible types: Chef cannot be converted to Robot', "error: '{' expected", w.cook],
      rest: [`    String act() { return "${w.cook}"; }`, '}', 'Robot r = new Chef();', 'System.out.println(r.act());'], correct: 2
    }
  })
};
