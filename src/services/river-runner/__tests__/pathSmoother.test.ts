import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { pathSmoother } from '@/services/river-runner/utils/pathSmoother';

const TYPE = TestType.Utility;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: pathSmoother`, () => {
    it('returns paths of length 3 or less unchanged', () => {
        const path = [
            [0, 0],
            [1, 1],
            [2, 2],
        ];

        expect(pathSmoother(path)).toEqual(path);
    });

    it('preserves the start and end coordinates by default', () => {
        const path = [
            [0, 0],
            [10, 0],
            [20, 10],
            [30, 0],
            [40, 0],
        ];

        const result = pathSmoother(path);

        expect(result[0]).toEqual(path[0]);
        expect(result[1]).toEqual(path[1]);
        expect(result.at(-1)).toEqual(path.at(-1));
    });

    it('smooths interior coordinates', () => {
        const path = [
            [0, 0],
            [0, 0],
            [30, 30],
            [0, 0],
            [0, 0],
        ];

        const result = pathSmoother(path);

        expect(result[2]).not.toEqual(path[2]);
        expect(result[2][0]).toBeCloseTo(10);
        expect(result[2][1]).toBeCloseTo(10);
    });

    it('respects custom preserve values', () => {
        const path = [
            [0, 0],
            [10, 0],
            [20, 10],
            [30, 0],
            [40, 0],
        ];

        const result = pathSmoother(path, 1, 1, 2);

        expect(result[0]).toEqual(path[0]);
        expect(result[3]).toEqual(path[3]);
        expect(result[4]).toEqual(path[4]);
    });

    it('applies stronger smoothing with a larger coefficient', () => {
        const path = [
            [0, 0],
            [0, 0],
            [100, 100],
            [0, 0],
            [0, 0],
        ];

        const lightSmooth = pathSmoother(path, 1);
        const heavySmooth = pathSmoother(path, 2);

        expect(heavySmooth[2][0]).toBeLessThan(lightSmooth[2][0]);
        expect(heavySmooth[2][1]).toBeLessThan(lightSmooth[2][1]);
    });
});
