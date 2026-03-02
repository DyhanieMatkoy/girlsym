/**
 * Basic setup test to verify testing infrastructure
 */
describe('Project Setup', () => {
  it('should have testing infrastructure configured', () => {
    expect(true).toBe(true);
  });

  it('should support TypeScript', () => {
    const value: number = 42;
    expect(value).toBe(42);
  });
});
