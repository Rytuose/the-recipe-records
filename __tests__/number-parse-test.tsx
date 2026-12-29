import { parseNumber } from '@/recipe/recipe_parser';

test('Properly parses single integer', async () => {
    let [min, max] = parseNumber("1");
    expect(min).toBe(1)
    expect(max).toBe(1)
});

test('Properly parses single float', async () => {
    let [min, max] = parseNumber("1.123");
    expect(min).toBe(1.123)
    expect(max).toBe(1.123)
});

test('Properly parses single fraction 1', async () => {
    let [min, max] = parseNumber("1/2");
    expect(min).toBe(1/2)
    expect(max).toBe(1/2)
});

test('Properly parses single fraction 2', async () => {
    let [min, max] = parseNumber("12/13");
    expect(min).toBe(12/13)
    expect(max).toBe(12/13)
});

test('Properly parses spaced out single fraction 2', async () => {
    let [min, max] = parseNumber("12 /13");
    expect(min).toBe(12/13)
    expect(max).toBe(12/13)
});

test('Properly parses integer range', async () => {
    let [min, max] = parseNumber("1-2");
    expect(min).toBe(1)
    expect(max).toBe(2)
});

test('Properly parses integer range with spacing', async () => {
    let [min, max] = parseNumber("12 - 13");
    expect(min).toBe(12)
    expect(max).toBe(13)
});

test('Properly parses float range', async () => {
    let [min, max] = parseNumber("1.5 - 2.123");
    expect(min).toBe(1.5)
    expect(max).toBe(2.123)
});

test('Properly parses fracion range', async () => {
    let [min, max] = parseNumber("1/2-3/4");
    expect(min).toBe(1/2)
    expect(max).toBe(3/4)
});

test('Properly parses mixed fractions', async () => {
    let [min, max] = parseNumber("1 1 / 2");
    expect(min).toBe(3/2)
    expect(max).toBe(3/2)
});

test('Properly parses mixed fraction range', async () => {
    let [min, max] = parseNumber("1 1/2 - 2 2/3");
    expect(min).toBe(3/2)
    expect(max).toBe(8/3)
});

