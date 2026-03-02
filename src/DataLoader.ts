/**
 * DataLoader class for loading game data from JSON files
 * 
 * Validates Requirements: 11.1, 11.2
 */

import * as fs from 'fs';
import * as path from 'path';
import {
  Node,
  NodeId,
  Strategy,
  StrategyId,
  Shadow,
  ShadowId,
  Understanding,
  UnderstandingId,
} from './types';

import { SchemaValidator } from './SchemaValidator';

/**
 * DataLoader provides methods to load game data from JSON files
 * All data is validated against the appropriate schema during loading
 */
export class DataLoader {
  /**
   * Load all node definitions from a directory
   * @param directory Path to the nodes directory
   * @returns Map of NodeId to Node
   */
  loadNodes(directory: string): Map<NodeId, Node> {
    const nodes = new Map<NodeId, Node>();
    
    // Read all JSON files from the directory recursively
    const files = this.getAllJsonFiles(directory);
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const data: unknown = JSON.parse(content);
        
        // Validate the node data
        SchemaValidator.validateNode(data);
        
        // After validation, we know data conforms to Node type
        nodes.set(data.id, data);
      } catch (error) {
        throw new Error(
          `Failed to load node from ${file}: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }
    
    return nodes;
  }

  /**
   * Load all strategy definitions from a directory
   * @param directory Path to the strategies directory
   * @returns Map of StrategyId to Strategy
   */
  loadStrategies(directory: string): Map<StrategyId, Strategy> {
    const strategies = new Map<StrategyId, Strategy>();
    
    // Read all JSON files from the directory
    const files = this.getAllJsonFiles(directory);
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const data: unknown = JSON.parse(content);
        
        // Validate the strategy data
        SchemaValidator.validateStrategy(data);
        
        // After validation, we know data conforms to Strategy type
        strategies.set(data.id, data);
      } catch (error) {
        throw new Error(
          `Failed to load strategy from ${file}: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }
    
    return strategies;
  }

  /**
   * Load all shadow definitions from a directory
   * @param directory Path to the shadows directory
   * @returns Map of ShadowId to Shadow
   */
  loadShadows(directory: string): Map<ShadowId, Shadow> {
    const shadows = new Map<ShadowId, Shadow>();
    
    // Read all JSON files from the directory
    const files = this.getAllJsonFiles(directory);
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const data: unknown = JSON.parse(content);
        
        // Validate the shadow data
        SchemaValidator.validateShadow(data);
        
        // After validation, we know data conforms to Shadow type
        shadows.set(data.id, data);
      } catch (error) {
        throw new Error(
          `Failed to load shadow from ${file}: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }
    
    return shadows;
  }

  /**
   * Load all understanding definitions from a directory
   * @param directory Path to the understandings directory
   * @returns Map of UnderstandingId to Understanding
   */
  loadUnderstandings(directory: string): Map<UnderstandingId, Understanding> {
    const understandings = new Map<UnderstandingId, Understanding>();
    
    // Read all JSON files from the directory
    const files = this.getAllJsonFiles(directory);
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const data: unknown = JSON.parse(content);
        
        // Validate the understanding data
        SchemaValidator.validateUnderstanding(data);
        
        // After validation, we know data conforms to Understanding type
        understandings.set(data.id, data);
      } catch (error) {
        throw new Error(
          `Failed to load understanding from ${file}: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }
    
    return understandings;
  }

  /**
   * Recursively get all JSON files from a directory
   * @param directory Directory to search
   * @returns Array of file paths
   */
  private getAllJsonFiles(directory: string): string[] {
    const files: string[] = [];
    
    if (!fs.existsSync(directory)) {
      return files;
    }
    
    const entries = fs.readdirSync(directory, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);
      
      if (entry.isDirectory()) {
        // Recursively search subdirectories
        files.push(...this.getAllJsonFiles(fullPath));
      } else if (entry.isFile() && entry.name.endsWith('.json')) {
        files.push(fullPath);
      }
    }
    
    return files;
  }
}
