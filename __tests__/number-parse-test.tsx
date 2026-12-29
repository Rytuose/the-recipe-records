import { parseNumber } from '@/recipe/recipe_parser';

const testCases = [
    ['parses single integer', '1', 1, 1],
    ['parses single float', '1.123', 1.123, 1.123],
    ['parses single fraction 1', '1/2', 1 / 2, 1 / 2],
    ['parses single fraction 2', '12/13', 12 / 13, 12 / 13],
    ['parses spaced out single fraction 2', '12 /13', 12 / 13, 12 / 13],
    ['parses integer range', '1-2', 1, 2],
    ['parses integer range with spacing', '12 - 13', 12, 13],
    ['parses float range', '1.5 - 2.123', 1.5, 2.123],
    ['parses fraction range', '1/2-3/4', 1 / 2, 3 / 4],
    ['parses mixed fractions', '1 1 / 2', 3 / 2, 3 / 2],
    ['parses mixed fraction range', '1 1/2 - 2 2/3', 3 / 2, 8 / 3],
] as const;

for (const [message, input, expectedMin, expectedMax] of testCases) {
    test(`parseNumber ${message}`, async () => {
        const [min, max] = parseNumber(input);
        expect(min).toBe(expectedMin);
        expect(max).toBe(expectedMax);
    });
}
