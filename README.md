# Life Strategy Roguelike

A narrative roguelike game about life choices and resource management. Players navigate through 5 acts of life, making decisions that affect 5 key resources while managing the consequences of imbalances.

## Project Structure

```
├── src/              # Source code
├── tests/            # Test files (unit, property, integration)
├── data/             # Game data files (JSON)
│   ├── strategies/   # Strategy definitions
│   ├── nodes/        # Event node definitions
│   ├── shadows/      # Shadow effect definitions
│   └── understandings/ # Meta progression definitions
└── dist/             # Compiled output
```

## Setup

Install dependencies:
```bash
npm install
```

## Development

Build the project:
```bash
npm run build
```

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Lint code:
```bash
npm run lint
```

Format code:
```bash
npm run format
```

## Testing

This project uses a dual testing approach:
- **Unit tests** with Jest for specific examples and edge cases
- **Property-based tests** with fast-check for universal correctness properties

## Architecture

The game is built with a modular, data-driven architecture:
- **Resource Manager**: Tracks and modifies 5 key resources
- **Node System**: Presents events and applies choice consequences
- **Strategy System**: Manages life strategy archetypes
- **Shadow System**: Applies effects from resource imbalances
- **Act Controller**: Manages progression through 5 acts
- **Meta Progression**: Handles "Understandings" between runs
- **Game System**: Coordinates all components

See `.kiro/specs/life-strategy-roguelike/design.md` for detailed architecture.
