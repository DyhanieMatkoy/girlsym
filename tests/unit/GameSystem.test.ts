/**
 * Unit tests for GameSystem
 * 
 * Tests the main game coordinator class that orchestrates all systems.
 */

import { GameSystem } from '../../src/GameSystem';
import { PlayerProfile, GameState } from '../../src/types';

describe('GameSystem', () => {
  let gameSystem: GameSystem;
  let playerProfile: PlayerProfile;

  beforeEach(() => {
    // Create GameSystem with test data paths
    gameSystem = new GameSystem(
      'data/nodes',
      'data/strategies',
      'data/shadows',
      'data/understandings',
      'data/test_profile.json'
    );

    // Create a test player profile
    playerProfile = {
      playerId: 'test_player',
      unlockedUnderstandings: [],
      totalRuns: 0,
      victories: 0,
      defeats: 0
    };
  });

  describe('startNewRun', () => {
    it('should initialize a new game state with unique run ID', () => {
      const gameState1 = gameSystem.startNewRun('test_strategy', playerProfile);
      const gameState2 = gameSystem.startNewRun('test_strategy', playerProfile);

      expect(gameState1.runId).toBeDefined();
      expect(gameState2.runId).toBeDefined();
      expect(gameState1.runId).not.toBe(gameState2.runId);
    });

    it('should set current act to 1', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);

      expect(gameState.currentAct).toBe(1);
      expect(gameState.currentNodeIndex).toBe(0);
    });

    it('should apply selected strategy', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);

      expect(gameState.selectedStrategy).toBe('test_strategy');
    });

    it('should initialize with empty choice history', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);

      expect(gameState.choiceHistory).toEqual([]);
    });

    it('should copy unlocked understandings from player profile', () => {
      playerProfile.unlockedUnderstandings = ['understanding_1', 'understanding_2'];
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);

      expect(gameState.unlockedUnderstandings).toEqual(['understanding_1', 'understanding_2']);
    });
  });

  describe('getCurrentNode', () => {
    it('should return null when no nodes are available', () => {
      const gameState: GameState = {
        runId: 'test_run',
        startTimestamp: Date.now(),
        selectedStrategy: 'test_strategy',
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

      const node = gameSystem.getCurrentNode(gameState);
      expect(node).toBeNull();
    });

    it('should return null when node index exceeds available nodes', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentNodeIndex = 999;

      const node = gameSystem.getCurrentNode(gameState);
      expect(node).toBeNull();
    });
  });

  describe('checkVictoryConditions', () => {
    it('should return false if not in Act 5', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentAct = 4;

      const victory = gameSystem.checkVictoryConditions(gameState);
      expect(victory).toBe(false);
    });

    it('should return false if any resource is at zero', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentAct = 5;
      gameState.resources.love = 0;

      const victory = gameSystem.checkVictoryConditions(gameState);
      expect(victory).toBe(false);
    });

    it('should return false if 3 or more resources are critical', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentAct = 5;
      gameState.resources.selfRelationship = 15;
      gameState.resources.worldRelationship = 10;
      gameState.resources.love = 5;
      gameState.resources.freedom = 50;
      gameState.resources.safety = 50;

      const victory = gameSystem.checkVictoryConditions(gameState);
      expect(victory).toBe(false);
    });

    it('should return true if Act 5 complete with valid resources', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentAct = 5;
      gameState.resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const victory = gameSystem.checkVictoryConditions(gameState);
      expect(victory).toBe(true);
    });

    it('should return true with 2 critical resources (below threshold)', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentAct = 5;
      gameState.resources = {
        selfRelationship: 15,
        worldRelationship: 10,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const victory = gameSystem.checkVictoryConditions(gameState);
      expect(victory).toBe(true);
    });
  });

  describe('triggerVictory', () => {
    it('should increment victory count in player profile', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentAct = 5;

      gameSystem.triggerVictory(gameState, playerProfile);

      expect(playerProfile.victories).toBe(1);
      expect(playerProfile.totalRuns).toBe(1);
    });

    it('should return newly unlocked understandings', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentAct = 5;

      const newUnderstandings = gameSystem.triggerVictory(gameState, playerProfile);

      expect(Array.isArray(newUnderstandings)).toBe(true);
    });
  });

  describe('triggerDefeat', () => {
    it('should increment defeat count in player profile', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);

      gameSystem.triggerDefeat(gameState, playerProfile, 'resource_depleted');

      expect(playerProfile.defeats).toBe(1);
      expect(playerProfile.totalRuns).toBe(1);
    });

    it('should accept defeat reason', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);

      // Should not throw
      expect(() => {
        gameSystem.triggerDefeat(gameState, playerProfile, 'too_many_critical_resources');
      }).not.toThrow();
    });
  });

  describe('completeAct', () => {
    it('should return defeat if threshold check fails', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      // Set 3 critical resources to trigger defeat
      gameState.resources = {
        selfRelationship: 10,
        worldRelationship: 5,
        love: 15,
        freedom: 50,
        safety: 50
      };

      const result = gameSystem.completeAct(gameState);

      expect(result.status).toBe('defeat');
      expect(result.reason).toBe('too_many_critical_resources');
    });

    it('should return victory if Act 5 complete with valid conditions', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentAct = 5;
      gameState.resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const result = gameSystem.completeAct(gameState);

      expect(result.status).toBe('victory');
    });

    it('should advance to next act if not Act 5', () => {
      const gameState = gameSystem.startNewRun('test_strategy', playerProfile);
      gameState.currentAct = 1;
      gameState.resources = {
        selfRelationship: 50,
        worldRelationship: 50,
        love: 50,
        freedom: 50,
        safety: 50
      };

      const result = gameSystem.completeAct(gameState);

      expect(result.status).toBe('continue');
      expect(gameState.currentAct).toBe(2);
      expect(gameState.currentNodeIndex).toBe(0);
    });
  });

  describe('getters', () => {
    it('should return MetaProgressionSystem instance', () => {
      const metaSystem = gameSystem.getMetaProgressionSystem();
      expect(metaSystem).toBeDefined();
    });

    it('should return StrategySystem instance', () => {
      const strategySystem = gameSystem.getStrategySystem();
      expect(strategySystem).toBeDefined();
    });

    it('should return null ResourceManager before startNewRun', () => {
      const resourceManager = gameSystem.getResourceManager();
      expect(resourceManager).toBeNull();
    });

    it('should return ResourceManager after startNewRun', () => {
      gameSystem.startNewRun('test_strategy', playerProfile);
      const resourceManager = gameSystem.getResourceManager();
      expect(resourceManager).not.toBeNull();
    });

    it('should return current nodes array', () => {
      gameSystem.startNewRun('test_strategy', playerProfile);
      const nodes = gameSystem.getCurrentNodes();
      expect(Array.isArray(nodes)).toBe(true);
    });
  });
});
