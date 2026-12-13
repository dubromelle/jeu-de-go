import { describe, expect, it } from 'vitest';
import { adversaire } from '../src/engine/types';

describe('adversaire', () => {
  it('renvoie la couleur opposée', () => {
    expect(adversaire('noir')).toBe('blanc');
    expect(adversaire('blanc')).toBe('noir');
  });
});
