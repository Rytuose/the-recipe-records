import { applyIngredientNumberRegex } from '@/components/misc/number-regex';

const testCases = [
    ['accepts single number', '1', '1'],
    ['filters letters', 'a1a', '1'],
    ['accepts decimals 1', '1.123', '1.123'],
    ['accepts decimals 2', '.123', '0.123'],
    ['rejects multiple decimals', '1.123.123', '1.123'],
    ['accepts fractions', '1/2', '1/2'],
    ['accepts mixed fractions', '1 1/2', '1 1/2'],
    ['rejects decimal fractions 1', '1.1/2.1', '1.1'],
    ['rejects decimal fractions 2', '1/2.1', '1/2'],
    ['accepts integer ranges', '1-2', '1 - 2'],
    ['accepts float ranges', '1.1-2.1', '1.1 - 2.1'],
    ['accepts fraction ranges', '1/2-2/3', '1/2 - 2/3'],
    ['accepts mixed fraction ranges', '1 1/2-1 2/3', '1 1/2 - 1 2/3'],
    ['accepts mixed ranges 1', '1/2-1.5', '1/2 - 1.5'],
    ['accepts mixed ranges 2', '3 1/2-6', '3 1/2 - 6'],
    ['rejects double fractions 1', '5//2', '5'],
    ['rejects double fractions 2', '5/2/3', '5/2'],
    ['rejects double ranges', '2--3', '2'],
    ['rejects double ranges 2', '2-3-4', '2 - 3'],
    ['rejects leading space and double spaces', ' 1 -  2', '1 - 2'],
    ['rejects spaces between decimals', '2 . 1', '2.1'],
    ['rejects multiple length spaces', '2   /  1', '2/1'],
    ['edge case 1', '1/2.3/4', '1/2'],
    ['edge case 2', '1 1.2', '1'],
    ['edge case 3', '1.1 2', '1.1'],
    ['edge case 4', '1/2 -.75', '1/2 - 0.75'],
    ['edge case 5', '1 1/2 2', '1 1/2'],
    ['edge case 6', '1 - 2 2', '1 - 2'],
    ['edge case 7', '1 1.2', '1'],
    ['edge case 8', '1 1', '1'],
    ['edge case 9', '.', ''],
    ['edge case 10', '1.2.3-1.2', '1.2'],
    ['edge case 11', '1.2 3/4', '1.2'],
    ['edge case 11', '1 3-1/4', '1'],
    ['incomplete fractions 1', '/2', ''],
    ['incomplete fractions 2', '2/.', '2'],
    ['incomplete fractions 3', '/', ''],
    ['incomplete range 1', '-2', ''],
    ['incomplete range 2', '2-', '2'],
] as const;

for (const [message, startingString, targetString] of testCases) {
    test(`applyIngredientNumberRegex ${message}`, async () => {
        expect(applyIngredientNumberRegex(startingString)).toBe(targetString);
    });
}
