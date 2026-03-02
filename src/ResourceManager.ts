/**
 * ResourceManager Component
 * 
 * Manages the five key life resources throughout the game.
 * Handles resource modifications, bounds enforcement, and critical state detection.
 * 
 * Requirements: 1.2, 1.3, 1.4, 1.5
 */

import { Resources, ResourceModification } from './types';

import { GAME_CONFIG } from './config';

/**
 * ResourceManager handles all resource-related operations
 */
export class ResourceManager {
  private resources: Resources;

  /**
   * Creates a new ResourceManager with initial resource values
   * @param initialResources - Starting values for all five resources
   */
  constructor(initialResources: Resources) {
    this.resources = { ...initialResources };
    this.clampResources();
  }

  /**
   * Returns the current resource values
   * @returns A copy of the current resources
   */
  getResources(): Resources {
    return { ...this.resources };
  }

  /**
   * Applies a modification to a resource
   * @param modification - The modification to apply
   */
  applyModification(modification: ResourceModification): void {
    const { resource, delta } = modification;
    this.resources[resource] += delta;
    this.clampResources();
  }

  /**
   * Clamps all resource values to valid bounds [0, 100]
   */
  private clampResources(): void {
    const keys = Object.keys(this.resources) as (keyof Resources)[];
    const { min, max } = GAME_CONFIG.resources.bounds;
    for (const key of keys) {
      if (this.resources[key] < min) {
        this.resources[key] = min;
      } else if (this.resources[key] > max) {
        this.resources[key] = max;
      }
    }
  }

  /**
   * Checks if a resource is in the critical range (≤ 20)
   * @param resource - The resource to check
   * @returns true if the resource value is ≤ criticalThreshold
   */
  isCritical(resource: keyof Resources): boolean {
    return this.resources[resource] <= GAME_CONFIG.resources.bounds.criticalThreshold;
  }

  /**
   * Counts how many resources are in the critical range
   * @returns The number of resources with values ≤ criticalThreshold
   */
  countCriticalResources(): number {
    const keys = Object.keys(this.resources) as (keyof Resources)[];
    return keys.filter(key => this.isCritical(key)).length;
  }

  /**
   * Checks if any resource has reached zero
   * @returns true if at least one resource equals 0
   */
  hasResourceAtZero(): boolean {
    const keys = Object.keys(this.resources) as (keyof Resources)[];
    return keys.some(key => this.resources[key] === 0);
  }
}
