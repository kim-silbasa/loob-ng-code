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
  })
};
