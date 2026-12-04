import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { compileCardText } from '../src/engine/cardTextCompiler';
import { exportCardToJson } from '../src/engine/customCardLoader';

// CLI wrapper for the shorthand text-to-JSON card compiler.
// Usage:
//   npm run compile-card custom-cards/my-card.txt
//   npm run compile-card custom-cards/my-card.txt custom-cards/output.json

const args = process.argv.slice(2);
if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    console.log('Usage: npm run compile-card <input.txt> [output.json]');
    console.log('');
    console.log('Example:');
    console.log('  npm run compile-card custom-cards/my-card.txt');
    process.exit(args.length === 0 ? 1 : 0);
}

const inputPath = path.resolve(args[0]);
const defaultOut = inputPath.replace(/\.[^.]+$/, '') + '.json';
const outputPath = args[1] ? path.resolve(args[1]) : defaultOut;

let raw: string;
try {
    raw = readFileSync(inputPath, 'utf8');
} catch (err) {
    console.error(`Could not read "${inputPath}": ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
}

const fallbackName = path.basename(inputPath, path.extname(inputPath)).replace(/[-_]+/g, ' ');
const res = compileCardText(raw, fallbackName);
if (!res.ok) {
    console.error(`Compile failed:\n  ${res.error}`);
    process.exit(1);
}

writeFileSync(outputPath, exportCardToJson(res.card) + '\n', 'utf8');

const handCount = res.card.sections.reduce((n, s) => n + s.hands.length, 0);
const variantCount = res.card.sections.reduce(
    (n, s) => n + s.hands.reduce((m, h) => m + h.variants.length, 0),
    0,
);
console.log(`Compiled "${res.card.name}" successfully!`);
console.log(`  Sections: ${res.card.sections.length}`);
console.log(`  Hands:    ${handCount} (${variantCount} variants)`);
console.log(`  Output:   ${outputPath}`);
