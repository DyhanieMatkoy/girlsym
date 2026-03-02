/**
 * Unit tests for DataLoader class
 * 
 * Tests data loading functionality for nodes, strategies, shadows, and understandings
 */

import * as fs from 'fs';
import * as path from 'path';
import { DataLoader } from '../../src/DataLoader';
import { Node, Strategy, Shadow, Understanding } from '../../src/types';

describe('DataLoader', () => {
  let dataLoader: DataLoader;
  let tempDir: string;

  beforeEach(() => {
    dataLoader = new DataLoader();
    tempDir = path.join(__dirname, '../fixtures/temp_data');
    
    // Create temp directory structure
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
  });

  afterEach(() => {
    // Clean up temp directory
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  describe('loadStrategies', () => {
    it('should load valid strategy from JSON file', () => {
      const strategyDir = path.join(tempDir, 'strategies');
      fs.mkdirSync(strategyDir, { recursive: true });

      const strategy: Strategy = {
        id: 'test_strategy',
        name: 'Test Strategy',
        description: 'A test strategy',
        initialResources: {
          selfRelationship: 50,
          worldRelationship: 50,
          love: 50,
          freedom: 50,
          safety: 50,
        },
        uniqueNodes: [],
        associatedShadows: [],
        thematicDescription: 'Test theme',
      };

      fs.writeFileSync(
        path.join(strategyDir, 'test_strategy.json'),
        JSON.stringify(strategy, null, 2)
      );

      const strategies = dataLoader.loadStrategies(strategyDir);

      expect(strategies.size).toBe(1);
      expect(strategies.get('test_strategy')).toEqual(strategy);
    });

    it('should load multiple strategies from directory', () => {
      const strategyDir = path.join(tempDir, 'strategies');
      fs.mkdirSync(strategyDir, { recursive: true });

      const strategy1: Strategy = {
        id: 'strategy_1',
        name: 'Strategy 1',
        description: 'First strategy',
        initialResources: {
          selfRelationship: 40,
          worldRelationship: 60,
          love: 50,
          freedom: 70,
          safety: 30,
        },
        uniqueNodes: ['node1'],
        associatedShadows: ['shadow1'],
        thematicDescription: 'Theme 1',
      };

      const strategy2: Strategy = {
        id: 'strategy_2',
        name: 'Strategy 2',
        description: 'Second strategy',
        initialResources: {
          selfRelationship: 60,
          worldRelationship: 40,
          love: 50,
          freedom: 30,
          safety: 70,
        },
        uniqueNodes: ['node2'],
        associatedShadows: ['shadow2'],
        thematicDescription: 'Theme 2',
      };

      fs.writeFileSync(
        path.join(strategyDir, 'strategy_1.json'),
        JSON.stringify(strategy1, null, 2)
      );
      fs.writeFileSync(
        path.join(strategyDir, 'strategy_2.json'),
        JSON.stringify(strategy2, null, 2)
      );

      const strategies = dataLoader.loadStrategies(strategyDir);

      expect(strategies.size).toBe(2);
      expect(strategies.get('strategy_1')).toEqual(strategy1);
      expect(strategies.get('strategy_2')).toEqual(strategy2);
    });

    it('should throw error for invalid strategy data', () => {
      const strategyDir = path.join(tempDir, 'strategies');
      fs.mkdirSync(strategyDir, { recursive: true });

      const invalidStrategy = {
        id: 'invalid',
        name: 'Invalid',
        // Missing required fields
      };

      fs.writeFileSync(
        path.join(strategyDir, 'invalid.json'),
        JSON.stringify(invalidStrategy, null, 2)
      );

      expect(() => dataLoader.loadStrategies(strategyDir)).toThrow();
    });

    it('should throw error for strategy with invalid resource values', () => {
      const strategyDir = path.join(tempDir, 'strategies');
      fs.mkdirSync(strategyDir, { recursive: true });

      const invalidStrategy = {
        id: 'invalid',
        name: 'Invalid',
        description: 'Invalid strategy',
        initialResources: {
          selfRelationship: 150, // Invalid: > 100
          worldRelationship: 50,
          love: 50,
          freedom: 50,
          safety: 50,
        },
        uniqueNodes: [],
        associatedShadows: [],
        thematicDescription: 'Test',
      };

      fs.writeFileSync(
        path.join(strategyDir, 'invalid.json'),
        JSON.stringify(invalidStrategy, null, 2)
      );

      expect(() => dataLoader.loadStrategies(strategyDir)).toThrow(
        /must be between 0 and 100/
      );
    });

    it('should return empty map for non-existent directory', () => {
      const strategies = dataLoader.loadStrategies(
        path.join(tempDir, 'nonexistent')
      );
      expect(strategies.size).toBe(0);
    });
  });

  describe('loadNodes', () => {
    it('should load valid node from JSON file', () => {
      const nodeDir = path.join(tempDir, 'nodes');
      fs.mkdirSync(nodeDir, { recursive: true });

      const node: Node = {
        id: 'test_node',
        title: 'Test Node',
        description: 'A test node',
        narrativeText: 'Test narrative',
        choices: [
          {
            id: 'choice_1',
            text: 'Choice 1',
            consequences: [],
            availabilityConditions: [],
            unlocksNodes: [],
            requiresUnderstandings: [],
          },
        ],
        availabilityConditions: [],
        validActs: [1, 2],
      };

      fs.writeFileSync(
        path.join(nodeDir, 'test_node.json'),
        JSON.stringify(node, null, 2)
      );

      const nodes = dataLoader.loadNodes(nodeDir);

      expect(nodes.size).toBe(1);
      expect(nodes.get('test_node')).toEqual(node);
    });

    it('should load nodes from subdirectories recursively', () => {
      const nodeDir = path.join(tempDir, 'nodes');
      const act1Dir = path.join(nodeDir, 'act_1');
      const act2Dir = path.join(nodeDir, 'act_2');
      
      fs.mkdirSync(act1Dir, { recursive: true });
      fs.mkdirSync(act2Dir, { recursive: true });

      const node1: Node = {
        id: 'node_1',
        title: 'Node 1',
        description: 'First node',
        narrativeText: 'Narrative 1',
        choices: [],
        availabilityConditions: [],
        validActs: [1],
      };

      const node2: Node = {
        id: 'node_2',
        title: 'Node 2',
        description: 'Second node',
        narrativeText: 'Narrative 2',
        choices: [],
        availabilityConditions: [],
        validActs: [2],
      };

      fs.writeFileSync(
        path.join(act1Dir, 'node_1.json'),
        JSON.stringify(node1, null, 2)
      );
      fs.writeFileSync(
        path.join(act2Dir, 'node_2.json'),
        JSON.stringify(node2, null, 2)
      );

      const nodes = dataLoader.loadNodes(nodeDir);

      expect(nodes.size).toBe(2);
      expect(nodes.get('node_1')).toEqual(node1);
      expect(nodes.get('node_2')).toEqual(node2);
    });

    it('should throw error for invalid node data', () => {
      const nodeDir = path.join(tempDir, 'nodes');
      fs.mkdirSync(nodeDir, { recursive: true });

      const invalidNode = {
        id: 'invalid',
        // Missing required fields
      };

      fs.writeFileSync(
        path.join(nodeDir, 'invalid.json'),
        JSON.stringify(invalidNode, null, 2)
      );

      expect(() => dataLoader.loadNodes(nodeDir)).toThrow();
    });

    it('should throw error for node with invalid validActs', () => {
      const nodeDir = path.join(tempDir, 'nodes');
      fs.mkdirSync(nodeDir, { recursive: true });

      const invalidNode = {
        id: 'invalid',
        title: 'Invalid',
        description: 'Invalid node',
        narrativeText: 'Test',
        choices: [],
        availabilityConditions: [],
        validActs: [0, 6], // Invalid: must be 1-5
      };

      fs.writeFileSync(
        path.join(nodeDir, 'invalid.json'),
        JSON.stringify(invalidNode, null, 2)
      );

      expect(() => dataLoader.loadNodes(nodeDir)).toThrow(
        /validActs must contain numbers between 1 and 5/
      );
    });
  });

  describe('loadShadows', () => {
    it('should load valid shadow from JSON file', () => {
      const shadowDir = path.join(tempDir, 'shadows');
      fs.mkdirSync(shadowDir, { recursive: true });

      const shadow: Shadow = {
        id: 'test_shadow',
        name: 'Test Shadow',
        description: 'A test shadow',
        strategyId: 'test_strategy',
        triggerConditions: [],
        effects: [],
      };

      fs.writeFileSync(
        path.join(shadowDir, 'test_shadow.json'),
        JSON.stringify(shadow, null, 2)
      );

      const shadows = dataLoader.loadShadows(shadowDir);

      expect(shadows.size).toBe(1);
      expect(shadows.get('test_shadow')).toEqual(shadow);
    });

    it('should throw error for invalid shadow data', () => {
      const shadowDir = path.join(tempDir, 'shadows');
      fs.mkdirSync(shadowDir, { recursive: true });

      const invalidShadow = {
        id: 'invalid',
        name: 'Invalid',
        // Missing required fields
      };

      fs.writeFileSync(
        path.join(shadowDir, 'invalid.json'),
        JSON.stringify(invalidShadow, null, 2)
      );

      expect(() => dataLoader.loadShadows(shadowDir)).toThrow();
    });
  });

  describe('loadUnderstandings', () => {
    it('should load valid understanding from JSON file', () => {
      const understandingDir = path.join(tempDir, 'understandings');
      fs.mkdirSync(understandingDir, { recursive: true });

      const understanding: Understanding = {
        id: 'test_understanding',
        name: 'Test Understanding',
        description: 'A test understanding',
        unlockConditions: [],
        effects: [],
      };

      fs.writeFileSync(
        path.join(understandingDir, 'test_understanding.json'),
        JSON.stringify(understanding, null, 2)
      );

      const understandings = dataLoader.loadUnderstandings(understandingDir);

      expect(understandings.size).toBe(1);
      expect(understandings.get('test_understanding')).toEqual(understanding);
    });

    it('should throw error for invalid understanding data', () => {
      const understandingDir = path.join(tempDir, 'understandings');
      fs.mkdirSync(understandingDir, { recursive: true });

      const invalidUnderstanding = {
        id: 'invalid',
        name: 'Invalid',
        // Missing required fields
      };

      fs.writeFileSync(
        path.join(understandingDir, 'invalid.json'),
        JSON.stringify(invalidUnderstanding, null, 2)
      );

      expect(() => dataLoader.loadUnderstandings(understandingDir)).toThrow();
    });
  });

  describe('error handling', () => {
    it('should throw error for malformed JSON', () => {
      const strategyDir = path.join(tempDir, 'strategies');
      fs.mkdirSync(strategyDir, { recursive: true });

      fs.writeFileSync(
        path.join(strategyDir, 'malformed.json'),
        '{ invalid json }'
      );

      expect(() => dataLoader.loadStrategies(strategyDir)).toThrow();
    });

    it('should provide helpful error message with file path', () => {
      const strategyDir = path.join(tempDir, 'strategies');
      fs.mkdirSync(strategyDir, { recursive: true });

      const invalidStrategy = {
        id: 'invalid',
        // Missing required fields
      };

      const filePath = path.join(strategyDir, 'invalid.json');
      fs.writeFileSync(filePath, JSON.stringify(invalidStrategy, null, 2));

      expect(() => dataLoader.loadStrategies(strategyDir)).toThrow(
        /Failed to load strategy from/
      );
    });
  });
});
