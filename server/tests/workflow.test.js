const { canTransition, assertTransition } = require('../src/services/issueService');

describe('issue status workflow', () => {
  it.each([
    ['open', 'in_progress'],
    ['in_progress', 'in_review'],
    ['in_review', 'done'],
    ['in_review', 'in_progress'],
    ['done', 'open'],
  ])('allows %s -> %s', (from, to) => {
    expect(canTransition(from, to)).toBe(true);
  });

  it.each([
    ['open', 'done'],
    ['open', 'in_review'],
    ['in_progress', 'done'],
    ['done', 'in_review'],
  ])('rejects %s -> %s with 409', (from, to) => {
    expect(() => assertTransition(from, to)).toThrow(expect.objectContaining({ status: 409 }));
  });
});
