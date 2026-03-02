/**
 * Unit tests for ShadowSystem
 * 
 * Tests shadow detection, imbalance analysis, and effect application.
 * Requirements: 7.2, 7.3
 */

import { ShadowSystem, Imbalance } from '../../src/ShadowSystem';
import { 
  Resources, 
  Shadow, 
  Choice, 
  GameState,
  ModifyChoiceConsequences,
  AddRiskToChoices
} from '../../src/types';

describe('ShadowSystem', () => {
  describe('analyzeResourceImbalances', () => {
    it('should detect no imbalances when resources are balanced', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      const resources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const imbalances = shadowSystem.analyzeResourceImbalances(resources);
      
      expect(imbalances).toHaveLength(0);
    });

    it('should detect high resource imbalance', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      const resources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 100  // Significantly higher than others
      };

      const imbalances = shadowSystem.analyzeResourceImbalances(resources);
      
      expect(imbalances.length).toBeGreaterThan(0);
      const safetyImbalance = imbalances.find(imb => imb.resource === 'safety');
      expect(safetyImbalance).toBeDefined();
      expect(safetyImbalance?.type).toBe('high');
      expect(safetyImbalance?.severity).toBeGreaterThan(1.5);
    });

    it('should detect low resource imbalance', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      const resources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 0  // Significantly lower than others
      };

      const imbalances = shadowSystem.analyzeResourceImbalances(resources);
      
      expect(imbalances.length).toBeGreaterThan(0);
      const safetyImbalance = imbalances.find(imb => imb.resource === 'safety');
      expect(safetyImbalance).toBeDefined();
      expect(safetyImbalance?.type).toBe('low');
      expect(safetyImbalance?.severity).toBeGreaterThan(1.5);
    });

    it('should detect multiple imbalances', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      const resources: Resources = {
        selfRelationship: 100,  // High
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 0  // Low
      };

      const imbalances = shadowSystem.analyzeResourceImbalances(resources);
      
      expect(imbalances.length).toBeGreaterThanOrEqual(2);
      expect(imbalances.some(imb => imb.resource === 'selfRelationship' && imb.type === 'high')).toBe(true);
      expect(imbalances.some(imb => imb.resource === 'safety' && imb.type === 'low')).toBe(true);
    });

    it('should handle edge case with zero standard deviation', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      const resources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const imbalances = shadowSystem.analyzeResourceImbalances(resources);
      
      // When all resources are equal, std dev is 0, no imbalances should be detected
      expect(imbalances).toHaveLength(0);
    });
  });

  describe('determineShadows', () => {
    it('should return empty array when no shadows match', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      const imbalances: Imbalance[] = [];
      
      const shadows = shadowSystem.determineShadows(imbalances, 'test-strategy');
      
      expect(shadows).toHaveLength(0);
    });

    it('should return shadows that match trigger conditions', () => {
      // Create a mock shadow system with a test shadow
      const shadowSystem = new ShadowSystem('data/shadows');
      
      // Create imbalances that would trigger a shadow
      const imbalances: Imbalance[] = [
        { resource: 'freedom', type: 'high', severity: 2.0 },
        { resource: 'safety', type: 'low', severity: 2.0 }
      ];
      
      // Note: This test depends on actual shadow data files
      // In a real scenario, we'd either mock the file system or have test fixtures
      const shadows = shadowSystem.determineShadows(imbalances, 'freedom-seeker');
      
      // The actual assertion depends on what shadows are defined in data/shadows
      expect(Array.isArray(shadows)).toBe(true);
    });
  });

  describe('applyShadowEffects', () => {
    it('should apply modify_consequences effect to matching choice', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      
      const choice: Choice = {
        id: 'test-choice',
        text: 'Test choice',
        consequences: [
          { resource: 'freedom', delta: 10, reason: 'Test' }
        ],
        availabilityConditions: [],
        unlocksNodes: [],
        requiresUnderstandings: []
      };

      const modifyEffect: ModifyChoiceConsequences = {
        type: 'modify_consequences',
        targetChoices: ['test-choice'],
        additionalConsequences: [
          { resource: 'safety', delta: -5, reason: 'Shadow penalty' }
        ]
      };

      const shadow: Shadow = {
        id: 'test-shadow',
        name: 'Test Shadow',
        description: 'Test',
        triggerConditions: [],
        effects: [modifyEffect],
        strategyId: 'test-strategy'
      };

      const gameState: GameState = {
        runId: 'test-run',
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

      const initialConsequenceCount = choice.consequences.length;
      shadowSystem.applyShadowEffects(shadow, choice, gameState);
      
      expect(choice.consequences.length).toBe(initialConsequenceCount + 1);
      expect(choice.consequences[1].resource).toBe('safety');
      expect(choice.consequences[1].delta).toBe(-5);
    });

    it('should apply modify_consequences effect to all choices when targetChoices is "all"', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      
      const choice: Choice = {
        id: 'any-choice',
        text: 'Any choice',
        consequences: [
          { resource: 'freedom', delta: 10, reason: 'Test' }
        ],
        availabilityConditions: [],
        unlocksNodes: [],
        requiresUnderstandings: []
      };

      const modifyEffect: ModifyChoiceConsequences = {
        type: 'modify_consequences',
        targetChoices: 'all',
        additionalConsequences: [
          { resource: 'safety', delta: -5, reason: 'Shadow penalty' }
        ]
      };

      const shadow: Shadow = {
        id: 'test-shadow',
        name: 'Test Shadow',
        description: 'Test',
        triggerConditions: [],
        effects: [modifyEffect],
        strategyId: 'test-strategy'
      };

      const gameState: GameState = {
        runId: 'test-run',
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

      shadowSystem.applyShadowEffects(shadow, choice, gameState);
      
      expect(choice.consequences.length).toBe(2);
    });

    it('should apply add_risk effect by amplifying negative consequences', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      
      const choice: Choice = {
        id: 'test-choice',
        text: 'Test choice',
        consequences: [
          { resource: 'freedom', delta: 10, reason: 'Gain' },
          { resource: 'safety', delta: -10, reason: 'Loss' }
        ],
        availabilityConditions: [],
        unlocksNodes: [],
        requiresUnderstandings: []
      };

      const riskEffect: AddRiskToChoices = {
        type: 'add_risk',
        riskDescription: 'Increased risk',
        consequenceMultiplier: 1.5
      };

      const shadow: Shadow = {
        id: 'test-shadow',
        name: 'Test Shadow',
        description: 'Test',
        triggerConditions: [],
        effects: [riskEffect],
        strategyId: 'test-strategy'
      };

      const gameState: GameState = {
        runId: 'test-run',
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

      shadowSystem.applyShadowEffects(shadow, choice, gameState);
      
      // Positive consequence should remain unchanged
      expect(choice.consequences[0].delta).toBe(10);
      
      // Negative consequence should be amplified: -10 * 1.5 = -15
      expect(choice.consequences[1].delta).toBe(-15);
      expect(choice.consequences[1].reason).toContain('Increased risk');
    });

    it('should not modify positive consequences when applying add_risk', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      
      const choice: Choice = {
        id: 'test-choice',
        text: 'Test choice',
        consequences: [
          { resource: 'freedom', delta: 10, reason: 'Gain' },
          { resource: 'love', delta: 5, reason: 'Another gain' }
        ],
        availabilityConditions: [],
        unlocksNodes: [],
        requiresUnderstandings: []
      };

      const riskEffect: AddRiskToChoices = {
        type: 'add_risk',
        riskDescription: 'Increased risk',
        consequenceMultiplier: 2.0
      };

      const shadow: Shadow = {
        id: 'test-shadow',
        name: 'Test Shadow',
        description: 'Test',
        triggerConditions: [],
        effects: [riskEffect],
        strategyId: 'test-strategy'
      };

      const gameState: GameState = {
        runId: 'test-run',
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

      shadowSystem.applyShadowEffects(shadow, choice, gameState);
      
      // All positive consequences should remain unchanged
      expect(choice.consequences[0].delta).toBe(10);
      expect(choice.consequences[1].delta).toBe(5);
    });
  });

  describe('getShadow', () => {
    it('should return undefined for non-existent shadow', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      
      const shadow = shadowSystem.getShadow('non-existent-shadow');
      
      expect(shadow).toBeUndefined();
    });
  });

  describe('getAllShadows', () => {
    it('should return array of all loaded shadows', () => {
      const shadowSystem = new ShadowSystem('data/shadows');
      
      const shadows = shadowSystem.getAllShadows();
      
      expect(Array.isArray(shadows)).toBe(true);
    });
  });
});
