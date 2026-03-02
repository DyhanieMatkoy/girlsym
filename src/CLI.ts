import * as readline from 'readline';
import { Node, Choice, Resources, Shadow, GameState, ChoiceId, UnderstandingId } from './types';

export class CLI {
  private rl: readline.Interface;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  public displayWelcome(): void {
    console.clear();
    console.log("=================================");
    console.log("   LIFE STRATEGY ROGUELIKE");
    console.log("=================================\n");
  }

  public displayNode(node: Node): void {
    console.log(`\n=== ${node.title} ===`);
    console.log(`\n${node.description}`);
    console.log(`\n"${node.narrativeText}"`);
  }

  public displayChoices(choices: Choice[]): void {
    console.log('\nChoices:');
    choices.forEach((choice, index) => {
      console.log(`\n${index + 1}. ${choice.text}`);
      choice.consequences.forEach(c => {
         const sign = c.delta > 0 ? '+' : '';
         console.log(`   (${sign}${c.delta} ${c.resource}: ${c.reason})`);
      });
    });
  }

  public async promptChoiceSelection(choices: Choice[]): Promise<ChoiceId> {
    while (true) {
      const answer = await this.question(`\nSelect choice (1-${choices.length}): `);
      const index = parseInt(answer) - 1;
      if (index >= 0 && index < choices.length) {
        return choices[index].id;
      }
      console.log("Invalid selection. Please try again.");
    }
  }

  public async promptStrategySelection(strategies: {id: string, name: string, description: string}[]): Promise<string> {
    console.log('\nChoose your Life Strategy:');
    strategies.forEach((s, index) => {
      console.log(`\n${index + 1}. ${s.name}`);
      console.log(`   ${s.description}`);
    });

    while (true) {
      const answer = await this.question(`\nSelect strategy (1-${strategies.length}): `);
      const index = parseInt(answer) - 1;
      if (index >= 0 && index < strategies.length) {
        return strategies[index].id;
      }
      console.log("Invalid selection. Please try again.");
    }
  }

  public displayResources(resources: Resources): void {
    console.log('\n---------------------------------------------------');
    console.log(`Self: ${resources.selfRelationship} | World: ${resources.worldRelationship} | Love: ${resources.love} | Freedom: ${resources.freedom} | Safety: ${resources.safety}`);
    console.log('---------------------------------------------------');
  }

  public displayShadows(shadows: Shadow[]): void {
    if (shadows.length > 0) {
      console.log('\nActive Shadows:');
      shadows.forEach(s => console.log(`[!] ${s.name}: ${s.description}`));
    }
  }

  public displayActTransition(actNumber: number): void {
    console.log(`\n\n=== ACT ${actNumber} ===\n`);
    this.waitForKey('Press Enter to continue...');
  }

  public displayVictory(_gameState: GameState, newUnderstandings: UnderstandingId[]): void {
    console.log('\n\n=================================');
    console.log('           VICTORY');
    console.log('=================================');
    console.log('You have successfully navigated the complexities of life.');
    console.log('Your legacy is secure.');
    
    if (newUnderstandings.length > 0) {
      console.log('\nNew Understandings Unlocked:');
      newUnderstandings.forEach(u => console.log(`[*] ${u}`));
    }
  }

  public displayDefeat(_gameState: GameState, reason: string): void {
    console.log('\n\n=================================');
    console.log('           DEFEAT');
    console.log('=================================');
    console.log(`Your journey has ended prematurely.`);
    console.log(`Reason: ${reason}`);
  }

  public close(): void {
    this.rl.close();
  }

  public question(query: string): Promise<string> {
    return new Promise(resolve => this.rl.question(query, resolve));
  }

  public async waitForKey(message: string = 'Press Enter to continue...'): Promise<void> {
    await this.question(message);
  }
}
