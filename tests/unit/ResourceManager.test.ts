/**
 * Unit tests for ResourceManager
 * 
 * Tests specific examples and edge cases for resource management.
 * Requirements: 1.2, 1.5
 */

import { ResourceManager } from '../../src/ResourceManager';
import { Resources, ResourceModification } from '../../src/types';

describe('ResourceManager', () => {
  describe('constructor and getResources', () => {
    it('should initialize with provided resources', () => {
      const initial: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      const resources = manager.getResources();

      expect(resources).toEqual(initial);
    });

    it('should clamp initial resources to valid bounds', () => {
      const initial: Resources = {
        selfRelationship: 150,  // Above max
        worldRelationship: -10, // Below min
        love: 50,
        freedom: 100,
        safety: 0
      };

      const manager = new ResourceManager(initial);
      const resources = manager.getResources();

      expect(resources.selfRelationship).toBe(100);
      expect(resources.worldRelationship).toBe(0);
    });

    it('should return a copy of resources, not the original', () => {
      const initial: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      const resources = manager.getResources();
      resources.selfRelationship = 100;

      expect(manager.getResources().selfRelationship).toBe(50);
    });
  });

  describe('applyModification', () => {
    it('should apply positive modification correctly', () => {
      const initial: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      const modification: ResourceModification = {
        resource: 'selfRelationship',
        delta: 15,
        reason: 'Test increase'
      };

      manager.applyModification(modification);
      expect(manager.getResources().selfRelationship).toBe(65);
    });

    it('should apply negative modification correctly', () => {
      const initial: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      const modification: ResourceModification = {
        resource: 'freedom',
        delta: -20,
        reason: 'Test decrease'
      };

      manager.applyModification(modification);
      expect(manager.getResources().freedom).toBe(30);
    });

    it('should clamp to max when modification exceeds bounds', () => {
      const initial: Resources = {
        selfRelationship: 90,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      const modification: ResourceModification = {
        resource: 'selfRelationship',
        delta: 50,
        reason: 'Test overflow'
      };

      manager.applyModification(modification);
      expect(manager.getResources().selfRelationship).toBe(100);
    });

    it('should clamp to min when modification goes below bounds', () => {
      const initial: Resources = {
        selfRelationship: 10,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      const modification: ResourceModification = {
        resource: 'selfRelationship',
        delta: -50,
        reason: 'Test underflow'
      };

      manager.applyModification(modification);
      expect(manager.getResources().selfRelationship).toBe(0);
    });

    it('should handle zero delta modification', () => {
      const initial: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      const modification: ResourceModification = {
        resource: 'love',
        delta: 0,
        reason: 'No change'
      };

      manager.applyModification(modification);
      expect(manager.getResources().love).toBe(50);
    });
  });

  describe('isCritical', () => {
    it('should return true for resource at critical threshold', () => {
      const initial: Resources = {
        selfRelationship: 20,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.isCritical('selfRelationship')).toBe(true);
    });

    it('should return true for resource below critical threshold', () => {
      const initial: Resources = {
        selfRelationship: 10,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.isCritical('selfRelationship')).toBe(true);
    });

    it('should return false for resource above critical threshold', () => {
      const initial: Resources = {
        selfRelationship: 21,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.isCritical('selfRelationship')).toBe(false);
    });

    it('should return true for resource at zero', () => {
      const initial: Resources = {
        selfRelationship: 0,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.isCritical('selfRelationship')).toBe(true);
    });
  });

  describe('countCriticalResources', () => {
    it('should return 0 when no resources are critical', () => {
      const initial: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.countCriticalResources()).toBe(0);
    });

    it('should return 1 when one resource is critical', () => {
      const initial: Resources = {
        selfRelationship: 20,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.countCriticalResources()).toBe(1);
    });

    it('should return 3 when three resources are critical', () => {
      const initial: Resources = {
        selfRelationship: 10,
        worldRelationship: 15,
        love: 20,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.countCriticalResources()).toBe(3);
    });

    it('should return 5 when all resources are critical', () => {
      const initial: Resources = {
        selfRelationship: 10,
        worldRelationship: 5,
        love: 0,
        freedom: 20,
        safety: 15
      };

      const manager = new ResourceManager(initial);
      expect(manager.countCriticalResources()).toBe(5);
    });
  });

  describe('hasResourceAtZero', () => {
    it('should return false when no resources are at zero', () => {
      const initial: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.hasResourceAtZero()).toBe(false);
    });

    it('should return true when one resource is at zero', () => {
      const initial: Resources = {
        selfRelationship: 0,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.hasResourceAtZero()).toBe(true);
    });

    it('should return true when multiple resources are at zero', () => {
      const initial: Resources = {
        selfRelationship: 0,
        worldRelationship: 0,
        love: 50,
        freedom: 50,
        safety: 0
      };

      const manager = new ResourceManager(initial);
      expect(manager.hasResourceAtZero()).toBe(true);
    });

    it('should return false when resources are at critical but not zero', () => {
      const initial: Resources = {
        selfRelationship: 1,
        worldRelationship: 10,
        love: 20,
        freedom: 5,
        safety: 15
      };

      const manager = new ResourceManager(initial);
      expect(manager.hasResourceAtZero()).toBe(false);
    });
  });

  describe('boundary values', () => {
    it('should handle resource at exactly 0', () => {
      const initial: Resources = {
        selfRelationship: 0,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.getResources().selfRelationship).toBe(0);
      expect(manager.isCritical('selfRelationship')).toBe(true);
      expect(manager.hasResourceAtZero()).toBe(true);
    });

    it('should handle resource at exactly 20 (critical threshold)', () => {
      const initial: Resources = {
        selfRelationship: 20,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.getResources().selfRelationship).toBe(20);
      expect(manager.isCritical('selfRelationship')).toBe(true);
    });

    it('should handle resource at exactly 100', () => {
      const initial: Resources = {
        selfRelationship: 100,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const manager = new ResourceManager(initial);
      expect(manager.getResources().selfRelationship).toBe(100);
      expect(manager.isCritical('selfRelationship')).toBe(false);
    });
  });
});
