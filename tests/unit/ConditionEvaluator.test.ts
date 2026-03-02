/**
 * Unit tests for ConditionEvaluator
 * 
 * Tests specific examples and edge cases for condition evaluation.
 * Requirements: 3.3, 7.3, 8.3
 */

import { ConditionEvaluator } from '../../src/ConditionEvaluator';
import {
  GameState,
  Resources,
  ResourceCondition,
  ShadowCondition,
  UnderstandingCondition,
  HistoryCondition,
  Shadow
} from '../../src/types';

describe('ConditionEvaluator', () => {
  let evaluator: ConditionEvaluator;
  let baseGameState: GameState;

  beforeEach(() => {
    evaluator = new ConditionEvaluator();
    
    // Create a base game state for testing
    baseGameState = {
      runId: 'test-run-1',
      startTimestamp: Date.now(),
      selectedStrategy: 'test-strategy',
      currentAct: 1,
      currentNodeIndex: 0,
      completedNodes: [],
      resources: {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      },
      activeShadows: [],
      unlockedUnderstandings: [],
      choiceHistory: []
    };
  });

  describe('evaluateResourceCondition', () => {
    it('should evaluate gt (greater than) operator correctly', () => {
      const condition: ResourceCondition = {
        type: 'resource',
        resource: 'selfRelationship',
        operator: 'gt',
        value: 40
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      
      baseGameState.resources.selfRelationship = 40;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
      
      baseGameState.resources.selfRelationship = 30;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should evaluate lt (less than) operator correctly', () => {
      const condition: ResourceCondition = {
        type: 'resource',
        resource: 'love',
        operator: 'lt',
        value: 60
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      
      baseGameState.resources.love = 60;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
      
      baseGameState.resources.love = 70;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should evaluate gte (greater than or equal) operator correctly', () => {
      const condition: ResourceCondition = {
        type: 'resource',
        resource: 'freedom',
        operator: 'gte',
        value: 50
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      
      baseGameState.resources.freedom = 60;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      
      baseGameState.resources.freedom = 49;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should evaluate lte (less than or equal) operator correctly', () => {
      const condition: ResourceCondition = {
        type: 'resource',
        resource: 'safety',
        operator: 'lte',
        value: 50
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      
      baseGameState.resources.safety = 40;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      
      baseGameState.resources.safety = 51;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should evaluate eq (equal) operator correctly', () => {
      const condition: ResourceCondition = {
        type: 'resource',
        resource: 'worldRelationship',
        operator: 'eq',
        value: 50
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      
      baseGameState.resources.worldRelationship = 49;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
      
      baseGameState.resources.worldRelationship = 51;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should handle boundary values correctly', () => {
      const condition: ResourceCondition = {
        type: 'resource',
        resource: 'selfRelationship',
        operator: 'gte',
        value: 0
      };

      baseGameState.resources.selfRelationship = 0;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      
      baseGameState.resources.selfRelationship = 100;
      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
    });

    it('should evaluate conditions for all resource types', () => {
      const resources: (keyof Resources)[] = [
        'selfRelationship',
        'worldRelationship',
        'love',
        'freedom',
        'safety'
      ];

      resources.forEach(resource => {
        const condition: ResourceCondition = {
          type: 'resource',
          resource,
          operator: 'eq',
          value: 50
        };

        expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      });
    });
  });

  describe('evaluateShadowCondition', () => {
    it('should return true when shadow is active and condition expects active', () => {
      const shadow: Shadow = {
        id: 'shadow-1',
        name: 'Test Shadow',
        description: 'A test shadow',
        triggerConditions: [],
        effects: [],
        strategyId: 'test-strategy'
      };

      baseGameState.activeShadows = [shadow];

      const condition: ShadowCondition = {
        type: 'shadow',
        shadowId: 'shadow-1',
        active: true
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
    });

    it('should return false when shadow is not active and condition expects active', () => {
      const condition: ShadowCondition = {
        type: 'shadow',
        shadowId: 'shadow-1',
        active: true
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should return true when shadow is not active and condition expects inactive', () => {
      const condition: ShadowCondition = {
        type: 'shadow',
        shadowId: 'shadow-1',
        active: false
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
    });

    it('should return false when shadow is active and condition expects inactive', () => {
      const shadow: Shadow = {
        id: 'shadow-1',
        name: 'Test Shadow',
        description: 'A test shadow',
        triggerConditions: [],
        effects: [],
        strategyId: 'test-strategy'
      };

      baseGameState.activeShadows = [shadow];

      const condition: ShadowCondition = {
        type: 'shadow',
        shadowId: 'shadow-1',
        active: false
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should handle multiple active shadows correctly', () => {
      const shadow1: Shadow = {
        id: 'shadow-1',
        name: 'Shadow 1',
        description: 'First shadow',
        triggerConditions: [],
        effects: [],
        strategyId: 'test-strategy'
      };

      const shadow2: Shadow = {
        id: 'shadow-2',
        name: 'Shadow 2',
        description: 'Second shadow',
        triggerConditions: [],
        effects: [],
        strategyId: 'test-strategy'
      };

      baseGameState.activeShadows = [shadow1, shadow2];

      const condition1: ShadowCondition = {
        type: 'shadow',
        shadowId: 'shadow-1',
        active: true
      };

      const condition2: ShadowCondition = {
        type: 'shadow',
        shadowId: 'shadow-2',
        active: true
      };

      const condition3: ShadowCondition = {
        type: 'shadow',
        shadowId: 'shadow-3',
        active: true
      };

      expect(evaluator.evaluateCondition(condition1, baseGameState)).toBe(true);
      expect(evaluator.evaluateCondition(condition2, baseGameState)).toBe(true);
      expect(evaluator.evaluateCondition(condition3, baseGameState)).toBe(false);
    });
  });

  describe('evaluateUnderstandingCondition', () => {
    it('should return true when understanding is unlocked and condition expects unlocked', () => {
      baseGameState.unlockedUnderstandings = ['understanding-1'];

      const condition: UnderstandingCondition = {
        type: 'understanding',
        understandingId: 'understanding-1',
        unlocked: true
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
    });

    it('should return false when understanding is not unlocked and condition expects unlocked', () => {
      const condition: UnderstandingCondition = {
        type: 'understanding',
        understandingId: 'understanding-1',
        unlocked: true
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should return true when understanding is not unlocked and condition expects locked', () => {
      const condition: UnderstandingCondition = {
        type: 'understanding',
        understandingId: 'understanding-1',
        unlocked: false
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
    });

    it('should return false when understanding is unlocked and condition expects locked', () => {
      baseGameState.unlockedUnderstandings = ['understanding-1'];

      const condition: UnderstandingCondition = {
        type: 'understanding',
        understandingId: 'understanding-1',
        unlocked: false
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should handle multiple unlocked understandings correctly', () => {
      baseGameState.unlockedUnderstandings = [
        'understanding-1',
        'understanding-2',
        'understanding-3'
      ];

      const condition1: UnderstandingCondition = {
        type: 'understanding',
        understandingId: 'understanding-1',
        unlocked: true
      };

      const condition2: UnderstandingCondition = {
        type: 'understanding',
        understandingId: 'understanding-4',
        unlocked: true
      };

      expect(evaluator.evaluateCondition(condition1, baseGameState)).toBe(true);
      expect(evaluator.evaluateCondition(condition2, baseGameState)).toBe(false);
    });
  });

  describe('evaluateHistoryCondition', () => {
    it('should return true when choice was selected and condition expects selected', () => {
      baseGameState.choiceHistory = [
        {
          choiceId: 'choice-1',
          timestamp: Date.now(),
          resourcesBefore: baseGameState.resources,
          resourcesAfter: baseGameState.resources
        }
      ];

      const condition: HistoryCondition = {
        type: 'history',
        choiceId: 'choice-1',
        selected: true
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
    });

    it('should return false when choice was not selected and condition expects selected', () => {
      const condition: HistoryCondition = {
        type: 'history',
        choiceId: 'choice-1',
        selected: true
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should return true when choice was not selected and condition expects not selected', () => {
      const condition: HistoryCondition = {
        type: 'history',
        choiceId: 'choice-1',
        selected: false
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
    });

    it('should return false when choice was selected and condition expects not selected', () => {
      baseGameState.choiceHistory = [
        {
          choiceId: 'choice-1',
          timestamp: Date.now(),
          resourcesBefore: baseGameState.resources,
          resourcesAfter: baseGameState.resources
        }
      ];

      const condition: HistoryCondition = {
        type: 'history',
        choiceId: 'choice-1',
        selected: false
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });

    it('should handle multiple choices in history correctly', () => {
      baseGameState.choiceHistory = [
        {
          choiceId: 'choice-1',
          timestamp: Date.now() - 1000,
          resourcesBefore: baseGameState.resources,
          resourcesAfter: baseGameState.resources
        },
        {
          choiceId: 'choice-2',
          timestamp: Date.now() - 500,
          resourcesBefore: baseGameState.resources,
          resourcesAfter: baseGameState.resources
        },
        {
          choiceId: 'choice-3',
          timestamp: Date.now(),
          resourcesBefore: baseGameState.resources,
          resourcesAfter: baseGameState.resources
        }
      ];

      const condition1: HistoryCondition = {
        type: 'history',
        choiceId: 'choice-1',
        selected: true
      };

      const condition2: HistoryCondition = {
        type: 'history',
        choiceId: 'choice-4',
        selected: true
      };

      expect(evaluator.evaluateCondition(condition1, baseGameState)).toBe(true);
      expect(evaluator.evaluateCondition(condition2, baseGameState)).toBe(false);
    });

    it('should handle empty choice history', () => {
      const condition: HistoryCondition = {
        type: 'history',
        choiceId: 'choice-1',
        selected: true
      };

      expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(false);
    });
  });

  describe('complex scenarios', () => {
    it('should evaluate multiple different condition types correctly', () => {
      // Set up a complex game state
      baseGameState.resources.selfRelationship = 75;
      baseGameState.unlockedUnderstandings = ['understanding-1'];
      baseGameState.activeShadows = [{
        id: 'shadow-1',
        name: 'Test Shadow',
        description: 'A test shadow',
        triggerConditions: [],
        effects: [],
        strategyId: 'test-strategy'
      }];
      baseGameState.choiceHistory = [
        {
          choiceId: 'choice-1',
          timestamp: Date.now(),
          resourcesBefore: baseGameState.resources,
          resourcesAfter: baseGameState.resources
        }
      ];

      const resourceCondition: ResourceCondition = {
        type: 'resource',
        resource: 'selfRelationship',
        operator: 'gte',
        value: 70
      };

      const shadowCondition: ShadowCondition = {
        type: 'shadow',
        shadowId: 'shadow-1',
        active: true
      };

      const understandingCondition: UnderstandingCondition = {
        type: 'understanding',
        understandingId: 'understanding-1',
        unlocked: true
      };

      const historyCondition: HistoryCondition = {
        type: 'history',
        choiceId: 'choice-1',
        selected: true
      };

      expect(evaluator.evaluateCondition(resourceCondition, baseGameState)).toBe(true);
      expect(evaluator.evaluateCondition(shadowCondition, baseGameState)).toBe(true);
      expect(evaluator.evaluateCondition(understandingCondition, baseGameState)).toBe(true);
      expect(evaluator.evaluateCondition(historyCondition, baseGameState)).toBe(true);
    });

    it('should handle edge case with all resources at boundary values', () => {
      baseGameState.resources = {
        selfRelationship: 0,
        worldRelationship: 20,
        love: 50,
        freedom: 80,
        safety: 100
      };

      const conditions: ResourceCondition[] = [
        { type: 'resource', resource: 'selfRelationship', operator: 'eq', value: 0 },
        { type: 'resource', resource: 'worldRelationship', operator: 'eq', value: 20 },
        { type: 'resource', resource: 'love', operator: 'eq', value: 50 },
        { type: 'resource', resource: 'freedom', operator: 'eq', value: 80 },
        { type: 'resource', resource: 'safety', operator: 'eq', value: 100 }
      ];

      conditions.forEach(condition => {
        expect(evaluator.evaluateCondition(condition, baseGameState)).toBe(true);
      });
    });
  });
});
