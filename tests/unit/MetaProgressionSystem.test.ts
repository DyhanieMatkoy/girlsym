/**
 * Unit tests for MetaProgressionSystem
 * 
 * Tests understanding unlocking, persistence, and effect application
 * Requirements: 8.1, 8.2
 */

import { MetaProgressionSystem } from '../../src/MetaProgressionSystem';
import { GameState, PlayerProfile, Understanding } from '../../src/types';
import * as fs from 'fs';
import * as path from 'path';

describe('MetaProgressionSystem', () => {
  const testDataDir = 'tests/fixtures/meta_progression';
  const testUnderstandingsDir = path.join(testDataDir, 'understandings');
  const testProfilePath = path.join(testDataDir, 'test_profile.json');

  beforeAll(() => {
    // Create test data directory
    if (!fs.existsSync(testUnderstandingsDir)) {
      fs.mkdirSync(testUnderstandingsDir, { recursive: true });
    }

    // Create test understanding
    const testUnderstanding: Understanding = {
      id: 'test_understanding_1',
      name: 'Test Understanding',
      description: 'A test understanding',
      unlockConditions: [
        {
          type: 'victory',
          details: {}
        }
      ],
      effects: [
        {
          type: 'unlock_choices',
          choiceIds: ['choice_1', 'choice_2']
        }
      ]
    };

    fs.writeFileSync(
      path.join(testUnderstandingsDir, 'test_understanding_1.json'),
      JSON.stringify(testUnderstanding, null, 2)
    );
  });

  afterAll(() => {
    // Clean up test data
    if (fs.existsSync(testDataDir)) {
      fs.rmSync(testDataDir, { recursive: true, force: true });
    }
  });

  afterEach(() => {
    // Clean up test profile after each test
    if (fs.existsSync(testProfilePath)) {
      fs.unlinkSync(testProfilePath);
    }
    const backupPath = `${testProfilePath}.backup`;
    if (fs.existsSync(backupPath)) {
      fs.unlinkSync(backupPath);
    }
  });

  describe('loadPlayerProfile', () => {
    it('should create a new profile if none exists', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      const profile = system.loadPlayerProfile();

      expect(profile.playerId).toBeDefined();
      expect(profile.unlockedUnderstandings).toEqual([]);
      expect(profile.totalRuns).toBe(0);
      expect(profile.victories).toBe(0);
      expect(profile.defeats).toBe(0);
    });

    it('should load existing profile', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
      // Create a profile
      const originalProfile: PlayerProfile = {
        playerId: 'test_player',
        unlockedUnderstandings: ['understanding_1'],
        totalRuns: 5,
        victories: 2,
        defeats: 3
      };
      system.savePlayerProfile(originalProfile);

      // Load it back
      const loadedProfile = system.loadPlayerProfile();
      expect(loadedProfile.playerId).toBe('test_player');
      expect(loadedProfile.unlockedUnderstandings).toEqual(['understanding_1']);
      expect(loadedProfile.totalRuns).toBe(5);
      expect(loadedProfile.victories).toBe(2);
      expect(loadedProfile.defeats).toBe(3);
    });
  });

  describe('savePlayerProfile', () => {
    it('should save profile to disk', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
      const profile: PlayerProfile = {
        playerId: 'test_player',
        unlockedUnderstandings: ['understanding_1', 'understanding_2'],
        totalRuns: 10,
        victories: 5,
        defeats: 5
      };

      system.savePlayerProfile(profile);

      expect(fs.existsSync(testProfilePath)).toBe(true);
      
      const fileContent = fs.readFileSync(testProfilePath, 'utf-8');
      const savedProfile = JSON.parse(fileContent) as PlayerProfile;
      
      expect(savedProfile.playerId).toBe('test_player');
      expect(savedProfile.unlockedUnderstandings).toEqual(['understanding_1', 'understanding_2']);
    });

    it('should create backup of existing profile', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
      // Save first profile
      const profile1: PlayerProfile = {
        playerId: 'player_1',
        unlockedUnderstandings: ['understanding_1']
      };
      system.savePlayerProfile(profile1);

      // Save second profile (should create backup)
      const profile2: PlayerProfile = {
        playerId: 'player_2',
        unlockedUnderstandings: ['understanding_2']
      };
      system.savePlayerProfile(profile2);

      const backupPath = `${testProfilePath}.backup`;
      expect(fs.existsSync(backupPath)).toBe(true);
      
      const backupContent = fs.readFileSync(backupPath, 'utf-8');
      const backupProfile = JSON.parse(backupContent) as PlayerProfile;
      expect(backupProfile.playerId).toBe('player_1');
    });
  });

  describe('unlockUnderstandings', () => {
    it('should unlock understanding when conditions are met', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
      const gameState: GameState = {
        runId: 'test_run',
        startTimestamp: Date.now(),
        selectedStrategy: 'test_strategy',
        currentAct: 5,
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

      const profile: PlayerProfile = {
        playerId: 'test_player',
        unlockedUnderstandings: []
      };

      const newUnderstandings = system.unlockUnderstandings(gameState, profile);

      expect(newUnderstandings).toContain('test_understanding_1');
      expect(profile.unlockedUnderstandings).toContain('test_understanding_1');
    });

    it('should not unlock already unlocked understandings', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
      const gameState: GameState = {
        runId: 'test_run',
        startTimestamp: Date.now(),
        selectedStrategy: 'test_strategy',
        currentAct: 5,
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

      const profile: PlayerProfile = {
        playerId: 'test_player',
        unlockedUnderstandings: ['test_understanding_1']
      };

      const newUnderstandings = system.unlockUnderstandings(gameState, profile);

      expect(newUnderstandings).toEqual([]);
      expect(profile.unlockedUnderstandings).toEqual(['test_understanding_1']);
    });
  });

  describe('applyUnderstandingEffects', () => {
    it('should apply understanding effects to game state', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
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
        unlockedUnderstandings: ['test_understanding_1'],
        choiceHistory: []
      };

      // Should not throw error
      expect(() => {
        system.applyUnderstandingEffects('test_understanding_1', gameState);
      }).not.toThrow();
    });

    it('should handle non-existent understanding gracefully', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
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

      // Should not throw error, just log warning
      expect(() => {
        system.applyUnderstandingEffects('non_existent', gameState);
      }).not.toThrow();
    });
  });

  describe('getAllUnderstandings', () => {
    it('should return all loaded understandings', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
      const understandings = system.getAllUnderstandings();
      
      expect(understandings.length).toBeGreaterThan(0);
      expect(understandings.some(u => u.id === 'test_understanding_1')).toBe(true);
    });
  });

  describe('getUnderstanding', () => {
    it('should return understanding by ID', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
      const understanding = system.getUnderstanding('test_understanding_1');
      
      expect(understanding).toBeDefined();
      expect(understanding?.id).toBe('test_understanding_1');
      expect(understanding?.name).toBe('Test Understanding');
    });

    it('should return undefined for non-existent understanding', () => {
      const system = new MetaProgressionSystem(testUnderstandingsDir, testProfilePath);
      
      const understanding = system.getUnderstanding('non_existent');
      
      expect(understanding).toBeUndefined();
    });
  });
});
