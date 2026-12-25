import { describe, expect, it } from 'vitest';
import { validateTodoTitle } from './todoValidation';

describe('validateTodoTitle', () => {
  it('requires a non-empty title', () => {
    expect(validateTodoTitle('   ', [])).toBe('titleRequired');
  });

  it('rejects titles longer than 19 characters', () => {
    expect(validateTodoTitle('12345678901234567890', [])).toBe('titleTooLong');
  });

  it('rejects duplicate titles without case sensitivity', () => {
    expect(validateTodoTitle('read book', [{ id: 1, title: 'Read Book' }])).toBe('titleDuplicate');
  });

  it('allows the current title while editing the same todo', () => {
    expect(validateTodoTitle('Read Book', [{ id: 1, title: 'Read Book' }], 1)).toBeNull();
  });

  it('accepts a unique title after trimming whitespace', () => {
    expect(validateTodoTitle('  Plan day  ', [])).toBeNull();
  });
});
