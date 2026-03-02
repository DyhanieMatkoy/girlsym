/**
 * Unit tests for NodeSystem
 * 
 * Tests node choice filtering, choice application, and edge cases.
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.1
 */

import { NodeSystem } from '../../src/NodeSystem';
import { ResourceManager } from '../../src/ResourceManager';
import {
  Node,
  Choice,
  GameState,
  Resources,
  ResourceCondition
} from '../../src/types';

describe('NodeSystem', () => {
  let nodeSystem: NodeSystem;

  beforeEach(() => {
    nodeSystem = new NodeSystem();
  });

  // Helper to create a basic game state
  const createGameState = (resources: Resources): GameState => ({
    runId: 'test-run',
    startTimestamp: Date.now(),
    selectedStrategy: 'test-strategy',
    currentAct: 1,
    currentNodeIndex: 0,
    completedNodes: [],
    resources,
    activeShadows: [],
    unlockedUnderstandings: [],
    choiceHistory: []
  });

  // Helper to create a basic choice
  const createChoice = (
    id: string,
    text: string,
    consequences: any[] = [],
    availabilityConditions: any[] = [],
    requiresUnderstandings: string[] = []
  ): Choice => ({
    id,
    text,
    consequences,
    availabilityConditions,
    unlocksNodes: [],
    requiresUnderstandings
  });

  describe('getAvailableChoices', () => {
    it('should return all choices when no conditions are present', () => {
      const node: Node = {
        id: 'test-node',
        title: 'Test Node',
        description: 'A test node',
        narrativeText: 'Test narrative',
        choices: [
          createChoice('choice1', 'Choice 1'),
          createChoice('choice2', 'Choice 2'),
          createChoice('choice3', 'Choice 3')
        ],
        availabilityConditions: [],
        validActs: [1]
      };

      const gameState = createGameState({
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      });

      const availableChoices = nodeSystem.getAvailableChoices(node, gameState);

      expect(availableChoices).toHaveLength(3);
      expect(availableChoices.map(c => c.id)).toEqual(['choice1', 'choice2', 'choice3']);
    });

    it('should filter choices by resource conditions', () => {
      const resourceCondition: ResourceCondition = {
        type: 'resource',
        resource: 'freedom',
        operator: 'gte',
        value: 60
      };

      const node: Node = {
        id: 'test-node',
        title: 'Test Node',
        description: 'A test node',
        narrativeText: 'Test narrative',
        choices: [
          createChoice('choice1', 'Choice 1'),
          createChoice('choice2', 'Choice 2 (requires high freedom)', [], [resourceCondition]),
          createChoice('choice3', 'Choice 3')
        ],
        availabilityConditions: [],
        validActs: [1]
      };

      const gameState = createGameState({
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 40, // Below threshold
        safety: 50
      });

      const availableChoices = nodeSystem.getAvailableChoices(node, gameState);

      expect(availableChoices).toHaveLength(2);
      expect(availableChoices.map(c => c.id)).toEqual(['choice1', 'choice3']);
    });

    it('should filter choices by understanding requirements', () => {
      const node: Node = {
        id: 'test-node',
        title: 'Test Node',
        description: 'A test node',
        narrativeText: 'Test narrative',
        choices: [
          createChoice('choice1', 'Choice 1'),
          createChoice('choice2', 'Choice 2 (requires understanding)', [], [], ['understanding1']),
          createChoice('choice3', 'Choice 3')
        ],
        availabilityConditions: [],
        validActs: [1]
      };

      const gameState = createGameState({
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      });

      const availableChoices = nodeSystem.getAvailableChoices(node, gameState);

      expect(availableChoices).toHaveLength(2);
      expect(availableChoices.map(c => c.id)).toEqual(['choice1', 'choice3']);
    });

    it('should include choice when understanding is unlocked', () => {
      const node: Node = {
        id: 'test-node',
        title: 'Test Node',
        description: 'A test node',
        narrativeText: 'Test narrative',
        choices: [
          createChoice('choice1', 'Choice 1'),
          createChoice('choice2', 'Choice 2 (requires understanding)', [], [], ['understanding1'])
        ],
        availabilityConditions: [],
        validActs: [1]
      };

      const gameState = createGameState({
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      });
      gameState.unlockedUnderstandings = ['understanding1'];

      const availableChoices = nodeSystem.getAvailableChoices(node, gameState);

      expect(availableChoices).toHaveLength(2);
      expect(availableChoices.map(c => c.id)).toEqual(['choice1', 'choice2']);
    });

    it('should provide emergency fallback when no choices are available', () => {
      const resourceCondition: ResourceCondition = {
        type: 'resource',
        resource: 'freedom',
        operator: 'gte',
        value: 60
      };

      const node: Node = {
        id: 'test-node',
        title: 'Test Node',
        description: 'A test node',
        narrativeText: 'Test narrative',
        choices: [
          createChoice('choice1', 'Choice 1', [], [resourceCondition]),
          createChoice('choice2', 'Choice 2', [], [resourceCondition])
        ],
        availabilityConditions: [],
        validActs: [1]
      };

      const gameState = createGameState({
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 30, // Below threshold for all choices
        safety: 50
      });

      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      const availableChoices = nodeSystem.getAvailableChoices(node, gameState);

      expect(availableChoices).toHaveLength(1);
      expect(availableChoices[0].id).toBe('choice1');
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining('No available choices for node test-node')
      );

      consoleWarnSpy.mockRestore();
    });
  });

  describe('applyChoice', () => {
    it('should apply resource consequences correctly', () => {
      const choice = createChoice('choice1', 'Choice 1', [
        { resource: 'freedom', delta: 10, reason: 'Gained freedom' },
        { resource: 'safety', delta: -5, reason: 'Lost safety' }
      ]);

      const initialResources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const gameState = createGameState({ ...initialResources });
      const resourceManager = new ResourceManager({ ...initialResources });

      nodeSystem.applyChoice(choice, gameState, resourceManager);

      const finalResources = resourceManager.getResources();
      expect(finalResources.freedom).toBe(60);
      expect(finalResources.safety).toBe(45);
      expect(finalResources.selfRelationship).toBe(50);
    });

    it('should record choice in history', () => {
      const choice = createChoice('choice1', 'Choice 1', [
        { resource: 'love', delta: 15, reason: 'Found love' }
      ]);

      const initialResources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const gameState = createGameState({ ...initialResources });
      const resourceManager = new ResourceManager({ ...initialResources });

      expect(gameState.choiceHistory).toHaveLength(0);

      nodeSystem.applyChoice(choice, gameState, resourceManager);

      expect(gameState.choiceHistory).toHaveLength(1);
      expect(gameState.choiceHistory[0].choiceId).toBe('choice1');
      expect(gameState.choiceHistory[0].resourcesBefore.love).toBe(50);
      expect(gameState.choiceHistory[0].resourcesAfter.love).toBe(65);
    });

    it('should update game state resources', () => {
      const choice = createChoice('choice1', 'Choice 1', [
        { resource: 'selfRelationship', delta: 20, reason: 'Self improvement' }
      ]);

      const initialResources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const gameState = createGameState({ ...initialResources });
      const resourceManager = new ResourceManager({ ...initialResources });

      nodeSystem.applyChoice(choice, gameState, resourceManager);

      expect(gameState.resources.selfRelationship).toBe(70);
    });

    it('should handle multiple consequences', () => {
      const choice = createChoice('choice1', 'Choice 1', [
        { resource: 'freedom', delta: 10, reason: 'Gained freedom' },
        { resource: 'safety', delta: -5, reason: 'Lost safety' },
        { resource: 'love', delta: 8, reason: 'Found connection' }
      ]);

      const initialResources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const gameState = createGameState({ ...initialResources });
      const resourceManager = new ResourceManager({ ...initialResources });

      nodeSystem.applyChoice(choice, gameState, resourceManager);

      const finalResources = resourceManager.getResources();
      expect(finalResources.freedom).toBe(60);
      expect(finalResources.safety).toBe(45);
      expect(finalResources.love).toBe(58);
    });

    it('should handle choice with no consequences', () => {
      const choice = createChoice('choice1', 'Choice 1', []);

      const initialResources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const gameState = createGameState({ ...initialResources });
      const resourceManager = new ResourceManager({ ...initialResources });

      nodeSystem.applyChoice(choice, gameState, resourceManager);

      const finalResources = resourceManager.getResources();
      expect(finalResources).toEqual(initialResources);
      expect(gameState.choiceHistory).toHaveLength(1);
    });

    it('should respect resource bounds when applying consequences', () => {
      const choice = createChoice('choice1', 'Choice 1', [
        { resource: 'freedom', delta: 100, reason: 'Massive freedom gain' }
      ]);

      const initialResources: Resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 80,
        safety: 50
      };

      const gameState = createGameState({ ...initialResources });
      const resourceManager = new ResourceManager({ ...initialResources });

      nodeSystem.applyChoice(choice, gameState, resourceManager);

      const finalResources = resourceManager.getResources();
      expect(finalResources.freedom).toBe(100); // Clamped to max
    });
  });
});
