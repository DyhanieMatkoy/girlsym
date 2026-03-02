/**
 * ShadowSystem Component
 * 
 * Manages shadow effects triggered by resource imbalances.
 * Analyzes resource distributions, determines applicable shadows,
 * and applies shadow effects to gameplay.
 * 
 * Requirements: 7.1, 7.2, 7.3, 9.3
 */

import * as fs from 'fs';
import * as path from 'path';
import { GAME_CONFIG } from './config';
import { 
  Resources, 
  Shadow, 
  ShadowId, 
  StrategyId, 
  Choice, 
  GameState,
  ImbalanceCondition,
  ModifyChoiceConsequences,
  AddRiskToChoices
} from './types';

/**
 * Represents a detected resource imbalance
 */
export interface Imbalance {
  resource: keyof Resources;
  type: 'high' | 'low';
  severity: number;  // How many standard deviations from mean
}

/**
 * ShadowSystem handles shadow detection and application
 */
export class ShadowSystem {
  private shadows: Map<ShadowId, Shadow>;

  /**
   * Creates a new ShadowSystem
   * @param shadowsPath - Path to the shadows data directory
   */
  constructor(shadowsPath: string = GAME_CONFIG.paths.shadows) {
    this.shadows = new Map();
    this.loadShadows(shadowsPath);
  }

  /**
   * Loads shadow data from JSON files in the specified directory
   * @param shadowsPath - Path to the shadows directory
   */
  private loadShadows(shadowsPath: string): void {
    if (!fs.existsSync(shadowsPath)) {
      console.warn(`Shadows directory not found: ${shadowsPath}, creating empty shadow system`);
      return;
    }

    const files = fs.readdirSync(shadowsPath);
    const jsonFiles = files.filter(file => file.endsWith('.json'));

    if (jsonFiles.length === 0) {
      console.warn(`No shadow files found in ${shadowsPath}`);
      return;
    }

    for (const file of jsonFiles) {
      const filePath = path.join(shadowsPath, file);
      try {
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const shadow = JSON.parse(fileContent) as Shadow;
        
        // Basic validation
        this.validateShadow(shadow);
        
        this.shadows.set(shadow.id, shadow);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        throw new Error(`Failed to load shadow from ${file}: ${errorMessage}`);
      }
    }
  }

  /**
   * Validates a shadow object
   * @param shadow - The shadow to validate
   * @throws Error if shadow is invalid
   */
  private validateShadow(shadow: Shadow): void {
    if (!shadow.id) {
      throw new Error('Shadow missing required field: id');
    }
    if (!shadow.name) {
      throw new Error(`Shadow ${shadow.id} missing required field: name`);
    }
    if (!Array.isArray(shadow.triggerConditions)) {
      throw new Error(`Shadow ${shadow.id} missing required field: triggerConditions`);
    }
    if (!Array.isArray(shadow.effects)) {
      throw new Error(`Shadow ${shadow.id} missing required field: effects`);
    }
  }

  /**
   * Analyzes resource imbalances by detecting outliers
   * 
   * Algorithm:
   * 1. Calculate mean and standard deviation of resource values
   * 2. Identify resources >1.5 std dev from mean as outliers
   * 3. Return list of imbalances with severity
   * 
   * @param resources - Current resource values
   * @returns Array of detected imbalances
   */
  analyzeResourceImbalances(resources: Resources): Imbalance[] {
    const imbalances: Imbalance[] = [];
    const resourceEntries = Object.entries(resources) as [keyof Resources, number][];
    
    // Calculate mean
    const values = resourceEntries.map(([_, value]) => value);
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    
    // Calculate standard deviation
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    // Identify outliers (resources >1.5 std dev from mean)
    for (const [resource, value] of resourceEntries) {
      const deviation = value - mean;
      const deviationInStdDevs = stdDev > 0 ? Math.abs(deviation) / stdDev : 0;
      
      if (deviationInStdDevs > 1.5) {
        imbalances.push({
          resource,
          type: deviation > 0 ? 'high' : 'low',
          severity: deviationInStdDevs
        });
      }
    }
    
    return imbalances;
  }

  /**
   * Determines which shadows should be activated based on imbalances
   * 
   * Algorithm:
   * 1. Get all shadows associated with the strategy
   * 2. For each shadow, check if imbalances match trigger conditions
   * 3. Return list of applicable shadows
   * 
   * @param imbalances - Detected resource imbalances
   * @param strategyId - Current strategy ID
   * @returns Array of shadows that should be activated
   */
  determineShadows(imbalances: Imbalance[], strategyId: StrategyId): Shadow[] {
    const applicableShadows: Shadow[] = [];
    
    // Get all shadows for this strategy
    const strategyShadows = Array.from(this.shadows.values())
      .filter(shadow => shadow.strategyId === strategyId);
    
    for (const shadow of strategyShadows) {
      // Check if imbalances match shadow trigger conditions
      if (this.matchesTriggerConditions(shadow.triggerConditions, imbalances)) {
        applicableShadows.push(shadow);
      }
    }
    
    return applicableShadows;
  }

  /**
   * Checks if imbalances match shadow trigger conditions
   * 
   * @param triggerConditions - Shadow's trigger conditions
   * @param imbalances - Detected imbalances
   * @returns true if conditions are met
   */
  private matchesTriggerConditions(
    triggerConditions: ImbalanceCondition[],
    imbalances: Imbalance[]
  ): boolean {
    // A shadow triggers if ANY of its trigger conditions match
    return triggerConditions.some(condition => 
      this.matchesSingleTriggerCondition(condition, imbalances)
    );
  }

  /**
   * Checks if imbalances match a single trigger condition
   * 
   * @param condition - A single trigger condition
   * @param imbalances - Detected imbalances
   * @returns true if the condition is met
   */
  private matchesSingleTriggerCondition(
    condition: ImbalanceCondition,
    imbalances: Imbalance[]
  ): boolean {
    // Check if all required high resources are present
    const hasAllHighResources = condition.highResources.every(resource =>
      imbalances.some(imb => imb.resource === resource && imb.type === 'high')
    );
    
    // Check if all required low resources are present
    const hasAllLowResources = condition.lowResources.every(resource =>
      imbalances.some(imb => imb.resource === resource && imb.type === 'low')
    );
    
    return hasAllHighResources && hasAllLowResources;
  }

  /**
   * Applies shadow effects to a choice and game state
   * 
   * This method modifies:
   * - Choice consequences (adds additional resource modifications)
   * - Node availability (through game state modification)
   * - Risk levels (amplifies negative consequences)
   * 
   * @param shadow - The shadow to apply
   * @param choice - The choice being selected
   * @param gameState - Current game state
   */
  applyShadowEffects(shadow: Shadow, choice: Choice, _gameState: GameState): void {
    for (const effect of shadow.effects) {
      switch (effect.type) {
        case 'modify_consequences':
          this.applyModifyConsequences(effect, choice);
          break;
        case 'modify_availability':
          // Node availability is handled by NodeSystem/ActController
          // We just record the effect in the game state
          // The actual filtering happens when nodes are selected
          break;
        case 'add_risk':
          this.applyAddRisk(effect, choice);
          break;
      }
    }
  }

  /**
   * Applies ModifyChoiceConsequences effect
   * Adds additional consequences to the choice
   * 
   * @param effect - The modify consequences effect
   * @param choice - The choice to modify
   */
  private applyModifyConsequences(
    effect: ModifyChoiceConsequences,
    choice: Choice
  ): void {
    // Check if this effect applies to this choice
    if (effect.targetChoices === 'all' || effect.targetChoices.includes(choice.id)) {
      // Add additional consequences to the choice
      choice.consequences.push(...effect.additionalConsequences);
    }
  }

  /**
   * Applies AddRiskToChoices effect
   * Amplifies negative consequences by the multiplier
   * 
   * @param effect - The add risk effect
   * @param choice - The choice to modify
   */
  private applyAddRisk(
    effect: AddRiskToChoices,
    choice: Choice
  ): void {
    // Amplify negative consequences
    for (const consequence of choice.consequences) {
      if (consequence.delta < 0) {
        // Multiply negative deltas by the risk multiplier
        consequence.delta = Math.floor(consequence.delta * effect.consequenceMultiplier);
        // Update reason to indicate risk
        consequence.reason = `${consequence.reason} (${effect.riskDescription})`;
      }
    }
  }

  /**
   * Gets a shadow by ID
   * @param id - The shadow ID
   * @returns The shadow object or undefined if not found
   */
  getShadow(id: ShadowId): Shadow | undefined {
    return this.shadows.get(id);
  }

  /**
   * Gets all loaded shadows
   * @returns Array of all shadows
   */
  getAllShadows(): Shadow[] {
    return Array.from(this.shadows.values());
  }
}
