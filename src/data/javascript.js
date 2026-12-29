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
  })
};
