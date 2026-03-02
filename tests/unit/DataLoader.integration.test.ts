/**
 * Integration tests for DataLoader with actual data files
 */

import * as path from 'path';
import { DataLoader } from '../../src/DataLoader';

describe('DataLoader Integration', () => {
  let dataLoader: DataLoader;

  beforeEach(() => {
    dataLoader = new DataLoader();
  });

  describe('loading from actual data directory', () => {
    it('should load strategies from data/strategies directory', () => {
      const strategiesDir = path.join(__dirname, '../../data/strategies');
      const strategies = dataLoader.loadStrategies(strategiesDir);

      // Should load at least the test_strategy.json
      expect(strategies.size).toBeGreaterThanOrEqual(1);
      
      const testStrategy = strategies.get('test_strategy');
      expect(testStrategy).toBeDefined();
      expect(testStrategy?.name).toBe('Test Strategy');
      expect(testStrategy?.initialResources.selfRelationship).toBe(50);
    });

    it('should handle empty nodes directory', () => {
      const nodesDir = path.join(__dirname, '../../data/nodes');
      const nodes = dataLoader.loadNodes(nodesDir);

      // Directory exists but may be empty (only .gitkeep)
      expect(nodes).toBeInstanceOf(Map);
    });

    it('should handle empty shadows directory', () => {
      const shadowsDir = path.join(__dirname, '../../data/shadows');
      const shadows = dataLoader.loadShadows(shadowsDir);

      // Directory exists but may be empty (only .gitkeep)
      expect(shadows).toBeInstanceOf(Map);
    });

    it('should handle empty understandings directory', () => {
      const understandingsDir = path.join(__dirname, '../../data/understandings');
      const understandings = dataLoader.loadUnderstandings(understandingsDir);

      // Directory exists but may be empty (only .gitkeep)
      expect(understandings).toBeInstanceOf(Map);
    });
  });
});
