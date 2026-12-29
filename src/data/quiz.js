// Pre-test at post-test: 16 tanong sa Java, 2 bawat level. Pareho ang tanong sa dalawa, iba ang ayos.
// Ang UNANG choice ang laging tama dito; hinahalo ang ayos kapag ipinakita sa player.
// Ang choice na may @ sa unahan ay key sa src/i18n; ang iba ay code o output.
// Ang text ng tanong ay nasa key na quiz.<id>.
export const QUIZ = [
  { id: 1, level: 1, choices: ['System.out.println("Hi");', 'System.out.println(Hi);', 'System.println("Hi");', 'print.out("Hi");'] },
  { id: 2, level: 1, code: ['System.out.print("A");', '// System.out.print("B");', 'System.out.print("C");'], choices: ['AC', 'ABC', 'B', 'CA'] },
  { id: 3, level: 2, choices: ['int x = 25;', 'int x = "25";', 'String x = 25;', 'boolean x = 25;'] },
  { id: 4, level: 2, code: ['String a = "3";', 'int b = 4;', 'System.out.print(a + b);'], choices: ['34', '7', '12', '@quiz.error'] },
  { id: 5, level: 3, code: ['System.out.print(2 + 3 * 4);'], choices: ['14', '20', '24', '9'] },
  { id: 6, level: 3, code: ['System.out.print(14 % 4);'], choices: ['2', '3', '3.5', '0'] },
  { id: 7, level: 4, code: ['int n = 10;', 'if (n > 10) {', '    System.out.print("A");', '} else if (n > 5) {', '    System.out.print("B");', '} else {', '    System.out.print("C");', '}'], choices: ['B', 'A', 'C', 'AB'] },
  { id: 8, level: 4, code: ['int x = 7;'], choices: ['x >= 7 && x != 8', 'x > 7 || x == 8', 'x < 7', '!(x == 7)'] },
  { id: 9, level: 5, code: ['for (int i = 0; i < 4; i++) {', '    System.out.print("*");', '}'], choices: ['4', '3', '5', '@quiz.forever'] },
  { id: 10, level: 5, code: ['int i = 1;', 'while (i < 4) {', '    System.out.print(i);', '    i++;', '}'], choices: ['123', '1234', '0123', '234'] },
  { id: 11, level: 6, code: ['int[] a = {5, 10, 15};', 'System.out.print(a[1]);'], choices: ['10', '5', '15', '@quiz.error'] },
  { id: 12, level: 6, code: ['int[] a = {5, 10, 15};'], choices: ['a[a.length - 1]', 'a[a.length]', 'a[last]', 'a[-1]'] },
  { id: 13, level: 7, code: ['static int f(int x, int y) {', '    return x - y;', '}', '', 'System.out.print(f(2, 10));'], choices: ['-8', '8', '12', '2'] },
  { id: 14, level: 7, choices: ['@quiz.14.a', '@quiz.14.b', '@quiz.14.c', '@quiz.14.d'] },
  { id: 15, level: 8, code: ['for (int i = 1; i < 5; i++) {', '    System.out.print(i);', '}'], choices: ['i <= 5', 'i < 4', 'i > 5', 'i = 5'] },
  { id: 16, level: 8, code: ['int age = 18;', 'if (age = 18) {', '    System.out.print("OK");', '}'], choices: ['@quiz.16.a', '@quiz.16.b', '@quiz.16.c', '@quiz.16.d'] }
];
