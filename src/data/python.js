const TYPE_ERROR = 'TypeError: can only concatenate str (not "int") to str';
export default {
  id: 'python', name: 'Python', color: '#5aa9e6', sample: 'name = "Ana"',
  boxes: w => ({
    names: ['name', 'age', 'grade', w.passed],
    values: ['"Ana"', '18', '95.5', 'True'],
    line: (box, v) => `${box} = ${v}`,
    print: ['print(name, age + 1, grade + 1)'],
    reject: () => null,
    output(slot) {
      if (slot[1] === 0 || slot[2] === 0) return TYPE_ERROR; // text + 1
      const plusOne = [null, '19', '96.5', '2']; // True + 1 ay 2 sa Python
      return [['Ana', '18', '95.5', 'True'][slot[0]], plusOne[slot[1]], plusOne[slot[2]]].join(' ');
    },
    fix: {
      options: [`${w.allowance} = "50"`, `${w.allowance} = '50'`, `${w.allowance} = 50`],
      results: [TYPE_ERROR, TYPE_ERROR, '70'],
      rest: [`${w.extra} = 20`, `print(${w.allowance} + ${w.extra})`],
      correct: 2
    }
  }),
  sign: w => ({
    learn: [
      { label: 'print', code: [`print("${w.hello}")`] },
      { label: '" "', code: [`"${w.hello}"`] },
      { label: '#', code: [`# ${w.greetNote}`] },
      { label: 'input', code: ['name = input()'] }
    ],
    setup: [],
    lines: [`print("${w.askName}")`, 'name = input()', `print("${w.iAm}" + name)`],
    /** Hindi gaya ng Java, tumatakbo muna ang Python hanggang sa linyang may mali. */
    run(order) {
      const out = []; let named = false;
      for (const i of order) {
        if (i === 1) named = true;
        else if (i === 0) out.push(w.askName);
        else if (named) out.push(`${w.iAm}Ana`);
        else return { out: [...out, "NameError: name 'name' is not defined"].join(' | '), why: 'early' };
      }
      return { out: out.join(' | '), why: order[0] === 0 ? null : 'silent' };
    },
    fix: {
      before: [`# ${w.greetNote}`],
      options: [`print(${w.hello})`, `print("${w.hello})`, `print("${w.hello}")`],
      results: [`NameError: name '${w.hello}' is not defined`, 'SyntaxError: unterminated string literal (detected at line 2)', w.hello],
      rest: [], correct: 2
    }
  }),
  mixer: w => ({
    learn: [
      { label: '+ -', code: ['5 + 2   # 7', '5 - 2   # 3'] },
      { label: '*', code: ['5 * 2   # 10'] },
      { label: '/  //', code: ['5 / 2    # 2.5', '5 // 2   # 2'] },
      { label: '%', code: ['5 % 2   # 1'] },
      { label: '( )', code: ['1 + 2 * 3     # 7', '(1 + 2) * 3   # 9'] }
    ],
    ops: ['//', '%', '*', '+'],
    names: [w.each, w.left, w.cost, w.total],
    line: (n, op) => `${n} = 17 ${op} 5`,
    calc: v => [3, 2, 85, 22][v],
    goals: [3, 2, 85, 22],
    fix: {
      options: ['average = 80 + 90 / 2', 'average = 80 + (90 / 2)', 'average = (80 + 90) / 2'],
      results: ['125.0', '125.0', '85.0'],
      rest: ['print(average)'], correct: 2
    }
  }),
  doors: w => ({
    learn: [
      { label: 'if', code: ['if age >= 18:', '    ...'] },
      { label: 'elif', code: ['elif age >= 13:', '    ...'] },
      { label: 'else', code: ['else:', '    ...'] },
      { label: '> == !=', code: ['18 >= 18   # True', '18 > 18    # False', '18 == 18   # True', '18 != 18   # False'] },
      { label: 'and or not', code: ['True and False   # False', 'True or False    # True', 'not True         # False'] }
    ],
    ages: [8, 13, 18, 40],
    names: [w.adult, w.teen, w.child],
    keywords: ['age >= 18', 'age >= 13', 'else'],
    code: ['if age >= 18:', `    ${w.door} = "${w.adult}"`, 'elif age >= 13:', `    ${w.door} = "${w.teen}"`, 'else:', `    ${w.door} = "${w.child}"`],
    hi: [0, 2, 4],
    door: age => age >= 18 ? 0 : age >= 13 ? 1 : 2,
    trace(age) { const say = n => `${age} >= ${n}: ${age >= n ? 'True' : 'False'}`; return age >= 18 ? say(18) : `${say(18)} | ${say(13)}`; },
    fix: {
      before: ['age = 18', `${w.ticket} = True`],
      options: [`if age > 18 and ${w.ticket}:`, `if age < 18 and ${w.ticket}:`, `if age >= 18 and ${w.ticket}:`],
      results: [w.denied, w.denied, w.enter],
      rest: [`    print("${w.enter}")`, 'else:', `    print("${w.denied}")`], correct: 2
    }
  }),
  rail: w => ({
    learn: [
      { label: 'for', code: ['for i in range(3):', '    print(i)'] },
      { label: 'range', code: ['list(range(0, 3, 1))   # [0, 1, 2]', 'list(range(5, 8, 1))   # [5, 6, 7]'] },
      { label: 'i += 1', code: ['i = 0', 'i += 1   # i = 1'] },
      { label: 'while', code: ['while i < 3:', '    i += 1'] }
    ],
    parts: ['0', '5', '1', '-1'],
    fits: null, // puwede ang kahit anong numero sa range; sa pagtakbo makikita kung mali
    code: p => [`for i in range(${p.join(', ')}):`, `    print("${w.box}", i)`],
    run(slot) {
      const [from, to, step] = slot.map(v => [0, 5, 1, -1][v]), all = [];
      if (step === 0) return { count: 0, why: 'zero', out: 'ValueError: range() arg 3 must not be zero' };
      for (let i = from; step > 0 ? i < to : i > to; i += step) all.push(i);
      return { count: all.length, why: !all.length ? 'empty' : all.join() !== '0,1,2,3,4' ? 'off' : null, out: all.map(i => `${w.box} ${i}`).join(' | ') };
    },
    fix: {
      before: ['i = 0'],
      options: ['while i <= 5:', 'while i < 4:', 'while i < 5:'],
      results: ['0 1 2 3 4 5', '0 1 2 3', '0 1 2 3 4'],
      rest: ['    print(i, end=" ")', '    i += 1'], correct: 2
    }
  }),
  shelf: w => {
    const items = [w.fruit0, w.fruit1, w.fruit2, w.fruit3], orders = [2, 0, 3, 1];
    return {
      items, orders,
      learn: [
        { label: '[ , ]', code: ['nums = [7, 8, 9]'] },
        { label: '[0]', code: ['nums = [7, 8, 9]', 'nums[0]   # 7', 'nums[2]   # 9'] },
        { label: 'len( )', code: ['nums = [7, 8, 9]', 'len(nums)   # 3'] },
        { label: 'for x in', code: ['for x in nums:', '    print(x)'] }
      ],
      setup: [`${w.fruits} = [`, `    ${items.map(s => `"${s}"`).join(', ')}]`],
      at: i => `${w.fruits}[${i}]`,
      line: i => `print(${w.fruits}[${i}])`,
      run(slot) {
        const over = slot.findIndex(v => v > 3);
        if (over >= 0) return { bad: over, crash: true, out: 'IndexError: list index out of range' };
        return { bad: slot.findIndex((v, i) => v !== orders[i]), out: slot.map(v => items[v]).join(' | ') };
      },
      fix: {
        before: ['names = ["Ana", "Ben", "Carlo"]'],
        options: ['print(names[3])', 'print(names[len(names)])', 'print(names[len(names) - 1])'],
        results: ['IndexError: list index out of range', 'IndexError: list index out of range', 'Carlo'],
        rest: [], correct: 2
      }
    };
  },
  machine: w => ({
    learn: [
      { label: w.twice, code: [`def ${w.twice}(n):`, '    return n * 2'] },
      { label: '(n)', code: [`def ${w.twice}(n):`] },
      { label: 'return', code: ['return n * 2'] },
      { label: `${w.twice}(4)`, code: [`${w.twice}(4)    # 8`, `${w.twice}(10)   # 20`] }
    ],
    names: [w.twice, w.addOne, w.square],
    defs: [`def ${w.twice}(n): return n * 2`, `def ${w.addOne}(n): return n + 1`, `def ${w.square}(n): return n * n`],
    calls: (m1, m2) => [`a = ${m1}(3)`, `b = ${m2}(a)`],
    apply: (m, n) => [n * 2, n + 1, n * n][m],
    fix: {
      before: [`def ${w.minus}(a, b):`, '    return a - b', ''],
      options: [`${w.change} = ${w.minus}(30, 100)`, `${w.change} = ${w.minus}(100, 100)`, `${w.change} = ${w.minus}(100, 30)`],
      results: ['-70', '0', '70'],
      rest: [`print(${w.change})`], correct: 2
    }
  }),
  factory: w => ({
    rounds: [
      { before: [], options: ['age = "15"', "age = '15'", 'age = 15'], rest: ['print(age + 1)'], correct: 2, results: [TYPE_ERROR, TYPE_ERROR, '16'] },
      { before: ['score = 75'], options: ['if score = 75:', 'if score > 75:', 'if score >= 75:'], correct: 2,
        rest: [`    print("${w.pass}")`, 'else:', `    print("${w.fail}")`], results: ["SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?", w.fail, w.pass] },
      { before: [], options: ['for i in range(1, 3):', 'for i in range(3, 1):', 'for i in range(1, 4):'], rest: ['    print(i, end=" ")'], correct: 2, results: ['1 2', '', '1 2 3'] },
      { before: [`${w.allowance} = [50, 20, 30]`], options: [`${w.first} = ${w.allowance}[1]`, `${w.first} = ${w.allowance}[3]`, `${w.first} = ${w.allowance}[0]`], rest: [`print(${w.first})`], correct: 2,
        results: ['20', 'IndexError: list index out of range', '50'] }
    ]
  }),
  blueprint: w => ({
    learn: [
      { label: 'class', code: ['class Robot:', '    ...'] },
      { label: '__init__', code: ['def __init__(self, n):', '    self.name = n'] },
      { label: 'self.name', code: ['self.name = n', 'self.battery = 50'] },
      { label: `${w.greet}(self)`, code: [`def ${w.greet}(self):`, '    print(self.name)'] },
      { label: 'Robot( )', code: ['a = Robot("Byte")', 'b = Robot("Bit")'] }
    ],
    // Sa Python, nasa loob ng __init__ ang attribute, kaya nauuna ang constructor.
    parts: ['def __init__(self, n)', 'self.name = n', `def ${w.greet}(self)`, 'Robot("Byte")'],
    code: has => ['class Robot:', has[0] ? '    def __init__(self, n):' : '    # 1', has[1] ? '        self.name = n' : '        # 2', has[2] ? `    def ${w.greet}(self): print(self.name)` : '    # 3', has[3] ? 'r = Robot("Byte")' : '# 4', `r.${w.greet}()`],
    out: 'Byte',
    fix: {
      before: ['# __init__(self, name, color)'],
      options: [`r = Robot("${w.red}", "Byte")`, 'r = Robot("Byte")', `r = Robot("Byte", "${w.red}")`],
      results: [w.red, "TypeError: Robot.__init__() missing 1 required positional argument: 'color'", 'Byte'],
      rest: ['print(r.name)'], correct: 2
    }
  }),
  vault: () => {
    const open = ['self.battery = 50', 'self.pin = "1234"', 'def get_battery(self): return self.__battery', 'def set_battery(self, b): self.__battery = b'];
    const done = ['self.__battery = 50', 'self.__pin = "1234"', open[2], open[3]], line = (has, i) => has[i] ? done[i] : `___ ${open[i]}`;
    return {
      members: ['battery', 'pin', 'get_battery()', 'set_battery(b)'], place: [0, 0, 1, 1], bins: ['__ private', 'public'],
      at: v => v + 2, // may __init__ sa unahan
      learn: [
        { label: '__', code: ['self.__battery = 50'] },
        { label: 'public', code: ['def walk(self): ...'] },
        { label: 'get', code: ['def get_battery(self):', '    return self.__battery'] },
        { label: 'set', code: ['def set_battery(self, b):', '    if 0 <= b <= 100: self.__battery = b'] }
      ],
      code: has => ['class Robot:', '    def __init__(self):', ...[0, 1].map(i => '        ' + line(has, i)), ...[2, 3].map(i => '    ' + line(has, i))],
      fix: {
        before: ['# self.__battery = 50', 'r = Robot()'],
        options: ['r.__battery = 100', 'r.get_battery() = 100', 'r.set_battery(100)'],
        results: ['50', "SyntaxError: cannot assign to function call here. Maybe you meant '==' instead of '='?", '100'],
        rest: ['print(r.get_battery())'], correct: 2
      }
    };
  },
  family: w => ({
    learn: [
      { label: '(Robot)', code: ['class Dancer(Robot): pass'] },
      { label: 'super', code: ['def __init__(self, n):', '    super().__init__(n)'] },
      { label: 'act(self)', code: [`def act(self): return "${w.dance}"`] },
      { label: 'r.act( )', code: ['r = Dancer()', `r.act()   # ${w.dance}`] }
    ],
    classes: ['Robot', 'Dancer', 'Guard'],
    call: who => `${who}().act()`,
    code: ['class Robot:', '    def act(self): return "Beep"', 'class Dancer(Robot):', `    def act(self): return "${w.dance}"`, 'class Guard(Robot): pass'],
    hi: [1, 3, 4],
    answers: ['Beep', w.dance, 'Beep', 'Error'],
    says: ['Beep', w.dance, 'Beep'],
    fix: {
      before: ['class Robot:', '    def act(self): return "Beep"'],
      options: ['class Chef:', 'class Chef extends Robot:', 'class Chef(Robot):'],
      results: ["AttributeError: 'Chef' object has no attribute 'act'", 'SyntaxError: invalid syntax', `Beep ${w.cook}`],
      rest: [`    def cook(self): return "${w.cook}"`, 'r = Chef()', 'print(r.act(), r.cook())'], correct: 2
    }
  })
};
