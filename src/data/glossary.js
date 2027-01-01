// Mga salita sa glossary: [key, level kung saan itinuturo, mga card ng level na iyon].
// Card: 'boxes.0' = unang card ng mga kahon. Object kapag iba ang ayos sa Python. Nasa i18n ang kahulugan (term.<key>.is).
// bug, syntax, at abstraction: may sariling halimbawa sa scenes/glossary.js.
const all = (name, n) => Array.from({ length: n }, (_, i) => `${name}.${i}`);
export const TERMS = [
  ['print', 1, ['sign.0', 'sign.1']], ['input', 1, ['sign.3']], ['comment', 1, ['sign.2']], ['variable', 2, ['boxes.0']], ['type', 2, all('boxes', 4)],
  ['operator', 3, all('mixer', 5)], ['condition', 4, all('doors', 5)], ['loop', 5, all('rail', 4)],
  ['array', 6, ['shelf.0', 'shelf.2', 'shelf.3']], ['index', 6, ['shelf.1']], ['function', 7, ['machine.0', 'machine.3']], ['parameter', 7, ['machine.1']],
  ['return', 7, ['machine.2']], ['bug', 8, []], ['syntax', 1, []], ['method', 9, ['blueprint.3']],
  ['class', 9, ['blueprint.0']], ['object', 9, ['blueprint.4']], ['attribute', 9, ['blueprint.1'], { python: ['blueprint.2'] }], ['constructor', 9, ['blueprint.2'], { python: ['blueprint.1'] }],
  ['encapsulation', 10, all('vault', 4)], ['inheritance', 11, ['family.0', 'family.1']], ['polymorphism', 11, ['family.2', 'family.3']], ['abstraction', 0, []]
];
export const cardsOf = ([, , cards, other], lang) => (other?.[lang] ?? cards).map(c => { const [data, i] = c.split('.'); return [data, Number(i)]; });
