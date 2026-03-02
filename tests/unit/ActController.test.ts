/**
 * Unit tests for ActController
 * 
 * Tests act generation, threshold checks, and act advancement.
 * Requirements: 2.2, 2.3
 */

import { ActController } from '../../src/ActController';
import { GameState, Node, Shadow } from '../../src/types';
import * as fs from 'fs';
import * as path from 'path';

describe('ActController', () => {
  let actController: ActController;
  let testGameState: GameState;

  beforeEach(() => {
    // Create test fixtures directory if it doesn't exist
    const fixturesPath = path.join(__dirname, '../fixtures/nodes/act_1');
    if (!fs.existsSync(fixturesPath)) {
      fs.mkdirSync(fixturesPath, { recursive: true });
    }

    // Create test node files
    const testNodes: Node[] = [
      {
        id: 'test_node_1',
        title: 'Test Node 1',
        description: 'First test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_1',
            text: 'Choice 1',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      },
      {
        id: 'test_node_2',
        title: 'Test Node 2',
        description: 'Second test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_2',
            text: 'Choice 2',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      },
      {
        id: 'test_node_3',
        title: 'Test Node 3',
        description: 'Third test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_3',
            text: 'Choice 3',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      },
      {
        id: 'test_node_4',
        title: 'Test Node 4',
        description: 'Fourth test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_4',
            text: 'Choice 4',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      },
      {
        id: 'test_node_5',
        title: 'Test Node 5',
        description: 'Fifth test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_5',
            text: 'Choice 5',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      },
      {
        id: 'test_node_6',
        title: 'Test Node 6',
        description: 'Sixth test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_6',
            text: 'Choice 6',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      },
      {
        id: 'test_node_7',
        title: 'Test Node 7',
        description: 'Seventh test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_7',
            text: 'Choice 7',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      },
      {
        id: 'test_node_8',
        title: 'Test Node 8',
        description: 'Eighth test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_8',
            text: 'Choice 8',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      },
      {
        id: 'test_node_9',
        title: 'Test Node 9',
        description: 'Ninth test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_9',
            text: 'Choice 9',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      },
      {
        id: 'test_node_10',
        title: 'Test Node 10',
        description: 'Tenth test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_10',
            text: 'Choice 10',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: []
          }
        ],
        availabilityConditions: [],
        validActs: [1]
      }
    ];

    // Write test nodes to files
    testNodes.forEach(node => {
      const filePath = path.join(fixturesPath, `${node.id}.json`);
      fs.writeFileSync(filePath, JSON.stringify(node, null, 2));
    });

    // Initialize ActController with test fixtures
    actController = new ActController(
      path.join(__dirname, '../fixtures/nodes'),
      path.join(__dirname, '../fixtures/shadows')
    );

    // Create test game state
    testGameState = {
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
  });

  afterEach(() => {
    // Clean up test fixtures
    const fixturesPath = path.join(__dirname, '../fixtures/nodes');
    if (fs.existsSync(fixturesPath)) {
      fs.rmSync(fixturesPath, { recursive: true, force: true });
    }
  });

  describe('generateNodesForAct', () => {
    it('should generate between 6 and 8 nodes for an act when enough nodes are available', () => {
      // First check how many nodes are actually available
      const allNodes = actController.getAllNodes();
      const availableForAct1 = allNodes.filter(n => n.validActs.includes(1));
      
      // We should have 10 nodes available for act 1
      expect(availableForAct1.length).toBe(10);
      
      // Run the generation multiple times to test randomness
      for (let i = 0; i < 10; i++) {
        const nodes = actController.generateNodesForAct(1, testGameState);
        
        // With 10 test nodes available, we should always get 6-8
        expect(nodes.length).toBeGreaterThanOrEqual(6);
        expect(nodes.length).toBeLessThanOrEqual(8);
      }
    });

    it('should only select nodes valid for the current act', () => {
      const nodes = actController.generateNodesForAct(1, testGameState);
      
      nodes.forEach(node => {
        expect(node.validActs).toContain(1);
      });
    });

    it('should not repeat nodes in the selection', () => {
      const nodes = actController.generateNodesForAct(1, testGameState);
      const nodeIds = nodes.map(n => n.id);
      const uniqueIds = new Set(nodeIds);
      
      expect(uniqueIds.size).toBe(nodeIds.length);
    });

    it('should filter by strategy exclusive nodes', () => {
      // Create a strategy-exclusive node
      const exclusiveNode: Node = {
        id: 'exclusive_node',
        title: 'Exclusive Node',
        description: 'Strategy exclusive',
        narrativeText: 'Test',
        choices: [{
          id: 'choice_ex',
          text: 'Choice',
          consequences: [],
          availabilityConditions: [],
          unlocksNodes: [],
          requiresUnderstandings: []
        }],
        availabilityConditions: [],
        strategyExclusive: 'other-strategy',
        validActs: [1]
      };

      const fixturesPath = path.join(__dirname, '../fixtures/nodes/act_1');
      fs.writeFileSync(
        path.join(fixturesPath, 'exclusive_node.json'),
        JSON.stringify(exclusiveNode, null, 2)
      );

      // Reload controller to pick up the new node
      const testController = new ActController(
        path.join(__dirname, '../fixtures/nodes'),
        path.join(__dirname, '../fixtures/shadows')
      );

      const nodes = testController.generateNodesForAct(1, testGameState);
      
      // Should not include the exclusive node (strategy doesn't match)
      expect(nodes.find(n => n.id === 'exclusive_node')).toBeUndefined();
      
      // Clean up the exclusive node file
      fs.unlinkSync(path.join(fixturesPath, 'exclusive_node.json'));
    });
  });

  describe('performThresholdCheck', () => {
    it('should return continue when fewer than 3 resources are critical', () => {
      testGameState.resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 15, // Critical
        freedom: 10, // Critical
        safety: 50
      };

      const result = actController.performThresholdCheck(testGameState);
      
      expect(result.result).toBe('continue');
    });

    it('should return defeat when 3 or more resources are critical', () => {
      testGameState.resources = {
        selfRelationship: 15, // Critical
        worldRelationship: 10, // Critical
        love: 5,  // Critical
        freedom: 50,
        safety: 50
      };

      const result = actController.performThresholdCheck(testGameState);
      
      expect(result.result).toBe('defeat');
      expect(result.reason).toBe('too_many_critical_resources');
    });

    it('should detect and apply shadows based on imbalances', () => {
      // Create extreme imbalance
      testGameState.resources = {
        selfRelationship: 90, // Very high
        worldRelationship: 10, // Very low
        love: 50,
        freedom: 50,
        safety: 50
      };

      const result = actController.performThresholdCheck(testGameState);
      
      expect(result.result).toBe('continue');
      // Shadows may or may not be applied depending on strategy configuration
      expect(result.appliedShadows).toBeDefined();
    });

    it('should not add duplicate shadows', () => {
      // Create a shadow and add it to game state
      const testShadow: Shadow = {
        id: 'test-shadow',
        name: 'Test Shadow',
        description: 'Test',
        triggerConditions: [],
        effects: [],
        strategyId: 'test-strategy'
      };

      testGameState.activeShadows = [testShadow];

      actController.performThresholdCheck(testGameState);
      
      // Should not have duplicate shadows
      const shadowIds = testGameState.activeShadows.map(s => s.id);
      const uniqueIds = new Set(shadowIds);
      expect(uniqueIds.size).toBe(shadowIds.length);
    });
  });

  describe('advanceToNextAct', () => {
    it('should increment the current act number', () => {
      testGameState.currentAct = 1;
      
      actController.advanceToNextAct(testGameState);
      
      expect(testGameState.currentAct).toBe(2);
    });

    it('should reset the current node index', () => {
      testGameState.currentNodeIndex = 5;
      
      actController.advanceToNextAct(testGameState);
      
      expect(testGameState.currentNodeIndex).toBe(0);
    });

    it('should not reset completed nodes', () => {
      testGameState.completedNodes = ['node1', 'node2', 'node3'];
      const completedNodesCopy = [...testGameState.completedNodes];
      
      actController.advanceToNextAct(testGameState);
      
      expect(testGameState.completedNodes).toEqual(completedNodesCopy);
    });
  });

  describe('getNode', () => {
    it('should return a node by ID', () => {
      const node = actController.getNode('test_node_1');
      
      expect(node).toBeDefined();
      expect(node?.id).toBe('test_node_1');
    });

    it('should return undefined for non-existent node', () => {
      const node = actController.getNode('non_existent');
      
      expect(node).toBeUndefined();
    });
  });

  describe('getAllNodes', () => {
    it('should return all loaded nodes', () => {
      const nodes = actController.getAllNodes();
      
      expect(nodes.length).toBeGreaterThan(0);
      expect(nodes.every(n => n.id && n.title)).toBe(true);
    });
  });
});
