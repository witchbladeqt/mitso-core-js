/* ************************************************************************************************
 *                                                                                                *
 * Please read the following tutorial before implementing tasks:                                   *
 * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer *
 * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object        *
 *                                                                                                *
 ************************************************************************************************ */

/**
 * Returns the rectangle object with width and height parameters and getArea() method
 *
 * @param {number} width
 * @param {number} height
 * @return {Object}
 *
 * @example
 *    const r = new Rectangle(10,20);
 *    console.log(r.width);       // => 10
 *    console.log(r.height);      // => 20
 *    console.log(r.getArea());   // => 200
 */
function Rectangle(width, height) {
  this.width = width;
  this.height = height;
  this.getArea = function getArea() {
    return this.width * this.height;
  };
}

/**
 * Returns the JSON representation of specified object
 *
 * @param {object} obj
 * @return {string}
 *
 * @example
 *    [1,2,3]   =>  '[1,2,3]'
 *    { width: 10, height : 20 } => '{"height":10,"width":20}'
 */
function getJSON(obj) {
  return JSON.stringify(obj);
}

/**
 * Returns the object of specified type from JSON representation
 *
 * @param {Object} proto
 * @param {string} json
 * @return {object}
 *
 * @example
 *    const r = fromJSON(Circle.prototype, '{"radius":10}');
 *
 */
function fromJSON(proto, json) {
  const obj = JSON.parse(json);
  Object.setPrototypeOf(obj, proto);
  return obj;
}

/**
 * Css selectors builder
 *
 * Each complex selector can consists of type, id, class, attribute, pseudo-class
 * and pseudo-element selectors:
 *
 *    element#id.class[attr]:pseudoClass::pseudoElement
 *              \----/\----/\----------/
 *              Can be several occurrences
 *
 * All types of selectors can be combined using the combination ' ','+','~','>' .
 *
 * The task is to design a single class, independent classes or classes hierarchy
 * and implement the functionality to build the css selectors using the provided cssSelectorBuilder.
 * Each selector should have the stringify() method to output the string representation
 * according to css specification.
 *
 * Provided cssSelectorBuilder should be used as facade only to create your own classes,
 * for example the first method of cssSelectorBuilder can be like this:
 *   element: function(value) {
 *       return new MySuperBaseElementSelector(...)...
 *   },
 *
 * The design of class(es) is totally up to you, but try to make it as simple,
 * clear and readable as possible.
 *
 * @example
 *
 *  const builder = cssSelectorBuilder;
 *
 *  builder.id('main').class('container').class('editable').stringify()
 *    => '#main.container.editable'
 *
 *  builder.element('a').attr('href$=".png"').pseudoClass('focus').stringify()
 *    => 'a[href$=".png"]:focus'
 *
 *  builder.combine(
 *      builder.element('div').id('main').class('container').class('draggable'),
 *      '+',
 *      builder.combine(
 *          builder.element('table').id('data'),
 *          '~',
 *           builder.combine(
 *               builder.element('tr').pseudoClass('nth-of-type(even)'),
 *               ' ',
 *               builder.element('td').pseudoClass('nth-of-type(even)')
 *           )
 *      )
 *  ).stringify()
 *    => 'div#main.container.draggable + table#data ~ tr:nth-of-type(even)   td:nth-of-type(even)'
 *
 *  For more examples see unit tests.
 */

const PART_ORDER = {
  element: 1,
  id: 2,
  class: 3,
  attr: 4,
  pseudoClass: 5,
  pseudoElement: 6,
};

const PART_MARKUP = {
  element: (value) => value,
  id: (value) => `#${value}`,
  class: (value) => `.${value}`,
  attr: (value) => `[${value}]`,
  pseudoClass: (value) => `:${value}`,
  pseudoElement: (value) => `::${value}`,
};

const UNIQUE_PARTS = ['element', 'id', 'pseudoElement'];

// eslint-disable-next-line max-len
const DUPLICATE_PART_ERROR = 'Element, id and pseudo-element should not occur more then one time inside the selector';
// eslint-disable-next-line max-len
const ORDER_ERROR = 'Selector parts should be arranged in the following order: element, id, class, attribute, pseudo-class, pseudo-element';

function createCssSelector(state) {
  const next = (part, value) => {
    const rank = PART_ORDER[part];
    if (UNIQUE_PARTS.includes(part) && state.used.includes(part)) {
      throw new Error(DUPLICATE_PART_ERROR);
    }
    if (rank < state.rank) {
      throw new Error(ORDER_ERROR);
    }
    return createCssSelector({
      rank,
      used: state.used.concat(part),
      text: `${state.text}${PART_MARKUP[part](value)}`,
    });
  };

  return {
    element(value) {
      return next('element', value);
    },
    id(value) {
      return next('id', value);
    },
    class(value) {
      return next('class', value);
    },
    attr(value) {
      return next('attr', value);
    },
    pseudoClass(value) {
      return next('pseudoClass', value);
    },
    pseudoElement(value) {
      return next('pseudoElement', value);
    },
    combine(selector1, combinator, selector2) {
      return {
        stringify() {
          return `${selector1.stringify()} ${combinator} ${selector2.stringify()}`;
        },
      };
    },
    stringify() {
      return state.text;
    },
  };
}

const cssSelectorBuilder = createCssSelector({
  rank: 0,
  used: [],
  text: '',
});

module.exports = {
  Rectangle,
  getJSON,
  fromJSON,
  cssSelectorBuilder,
};
