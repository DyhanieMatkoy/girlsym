/**
 * Unit tests for StrategySystem
 * 
 * Tests strategy loading, validation, and application to game state.
 * Requirements: 4.1, 4.2, 4.3, 4.4
 */

import { StrategySystem } from '../../src/StrategySystem';
import { GameState, Strategy } from '../../src/types';
import * as fs from 'fs';
import * as path from 'path';

describe('StrategySystem', () => {
  const testDataPath = path.join(__dirname, '../fixtures/strategies');
  
  beforeAll(() => {
    // Create test fixtures directory if it doesn't exist
    if (!fs.existsSync(testDataPath)) {
      fs.mkdirSync(testDataPath, { recursive: true });
    }

    // Create test strategy files
    const testStrategy1: Strategy = {
      id: 'test-balanced',
      name: 'Balanced Test Strategy',
      description: 'A balanced test strategy',
      initialResources: {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      },
      uniqueNodes: ['node1', 'node2'],
      associatedShadows: ['shadow1'],
      thematicDescription: 'Test theme'
    };

    const testStrategy2: Strategy = {
      id: 'test-freedom',
      name: 'Freedom Seeker',
      description: 'High freedom, low safety',
      initialResources: {
        selfRelationship: 60,
        worldRelationship: 40,
        love: 50,
        freedom: 80,
        safety: 20
      },
      uniqueNodes: ['node3'],
      associatedShadows: ['shadow2', 'shadow3'],
      thematicDescription: 'Freedom focused'
    };

    fs.writeFileSync(
      path.join(testDataPath, 'test-balanced.json'),
      JSON.stringify(testStrategy1, null, 2)
    );
    fs.writeFileSync(
      path.join(testDataPath, 'test-freedom.json'),
      JSON.stringify(testStrategy2, null, 2)
    );
  });

  afterAll(() => {
    // Clean up test fixtures
    if (fs.existsSync(testDataPath)) {
      const files = fs.readdirSync(testDataPath);
      for (const file of files) {
        fs.unlinkSync(path.join(testDataPath, file));
      }
      fs.rmdirSync(testDataPath);
    }
  });

  describe('loadStrategies', () => {
    it('should load strategies from JSON files', () => {
      const system = new StrategySystem(testDataPath);
      const strategies = system.getAllStrategies();
      
      expect(strategies).toHaveLength(2);
      expect(strategies.map(s => s.id)).toContain('test-balanced');
      expect(strategies.map(s => s.id)).toContain('test-freedom');
    });

    it('should throw error if strategies directory does not exist', () => {
      expect(() => {
        new StrategySystem('nonexistent/path');
      }).toThrow('Strategies directory not found');
    });

    it('should handle empty strategies directory', () => {
      const emptyPath = path.join(__dirname, '../fixtures/empty-strategies');
      fs.mkdirSync(emptyPath, { recursive: true });
      
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const system = new StrategySystem(emptyPath);
      
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('No strategy files found'));
      expect(system.getAllStrategies()).toHaveLength(0);
      
      consoleSpy.mockRestore();
      fs.rmdirSync(emptyPath);
    });
  });

  describe('getStrategy', () => {
    let system: StrategySystem;

    beforeEach(() => {
      system = new StrategySystem(testDataPath);
    });

    it('should return strategy by ID', () => {
      const strategy = system.getStrategy('test-balanced');
      
      expect(strategy.id).toBe('test-balanced');
      expect(strategy.name).toBe('Balanced Test Strategy');
      expect(strategy.initialResources.selfRelationship).toBe(50);
    });

    it('should throw error for invalid strategy ID', () => {
      expect(() => {
        system.getStrategy('nonexistent-strategy');
      }).toThrow('Strategy not found: nonexistent-strategy');
    });
  });

  describe('applyStrategy', () => {
    let system: StrategySystem;
    let gameState: GameState;

    beforeEach(() => {
      system = new StrategySystem(testDataPath);
      gameState = {
        runId: 'test-run',
        startTimestamp: Date.now(),
        selectedStrategy: '',
        currentAct: 1,
        currentNodeIndex: 0,
        completedNodes: [],
        resources: {
          selfRelationship: 0,
          worldRelationship: 0,
          love: 0,
          freedom: 0,
          safety: 0
        },
        activeShadows: [],
        unlockedUnderstandings: [],
        choiceHistory: []
      };
    });

    it('should set initial resources from strategy', () => {
      system.applyStrategy('test-balanced', gameState);
      
      expect(gameState.resources.selfRelationship).toBe(50);
      expect(gameState.resources.worldRelationship).toBe(50);
      expect(gameState.resources.love).toBe(50);
      expect(gameState.resources.freedom).toBe(50);
      expect(gameState.resources.safety).toBe(50);
    });

    it('should set selectedStrategy in game state', () => {
      system.applyStrategy('test-freedom', gameState);
      
      expect(gameState.selectedStrategy).toBe('test-freedom');
    });

    it('should apply different initial resources for different strategies', () => {
      system.applyStrategy('test-freedom', gameState);
      
      expect(gameState.resources.freedom).toBe(80);
      expect(gameState.resources.safety).toBe(20);
    });

    it('should throw error for invalid strategy ID', () => {
      expect(() => {
        system.applyStrategy('invalid-strategy', gameState);
      }).toThrow('Strategy not found: invalid-strategy');
    });
  });

  describe('strategy validation', () => {
    const invalidStrategyPath = path.join(__dirname, '../fixtures/invalid-strategies');

    beforeEach(() => {
      if (!fs.existsSync(invalidStrategyPath)) {
        fs.mkdirSync(invalidStrategyPath, { recursive: true });
      }
    });

    afterEach(() => {
      if (fs.existsSync(invalidStrategyPath)) {
        const files = fs.readdirSync(invalidStrategyPath);
        for (const file of files) {
          fs.unlinkSync(path.join(invalidStrategyPath, file));
        }
        fs.rmdirSync(invalidStrategyPath);
      }
    });

    it('should reject strategy with missing id', () => {
      const invalidStrategy = {
        name: 'Test',
        initialResources: {
          selfRelationship: 50,
          worldRelationship: 50,
          love: 50,
          freedom: 50,
          safety: 50
        }
      };

      fs.writeFileSync(
        path.join(invalidStrategyPath, 'invalid.json'),
        JSON.stringify(invalidStrategy)
      );

      expect(() => {
        new StrategySystem(invalidStrategyPath);
      }).toThrow('missing required field: id');
    });

    it('should reject strategy with invalid resource values', () => {
      const invalidStrategy = {
        id: 'invalid',
        name: 'Invalid Strategy',
        initialResources: {
          selfRelationship: 150, // Invalid: > 100
          worldRelationship: 50,
          love: 50,
          freedom: 50,
          safety: 50
        }
      };

      fs.writeFileSync(
        path.join(invalidStrategyPath, 'invalid.json'),
        JSON.stringify(invalidStrategy)
      );

      expect(() => {
        new StrategySystem(invalidStrategyPath);
      }).toThrow('invalid initial resource value');
    });

    it('should reject strategy with negative resource values', () => {
      const invalidStrategy = {
        id: 'invalid',
        name: 'Invalid Strategy',
        initialResources: {
          selfRelationship: -10, // Invalid: < 0
          worldRelationship: 50,
          love: 50,
          freedom: 50,
          safety: 50
        }
      };

      fs.writeFileSync(
        path.join(invalidStrategyPath, 'invalid.json'),
        JSON.stringify(invalidStrategy)
      );

      expect(() => {
        new StrategySystem(invalidStrategyPath);
      }).toThrow('invalid initial resource value');
    });
  });
});
