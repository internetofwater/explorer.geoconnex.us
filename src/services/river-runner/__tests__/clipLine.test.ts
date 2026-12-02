import { lineString } from '@turf/turf';

import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { clipLine } from '@/services/river-runner/utils/clipLine';

const TYPE = TestType.Utility;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: clipLine`, () => {
    it('clips a line from the nearest point to the downstream end', () => {
        const feature = lineString([
            [0, 0],
            [10, 0],
            [20, 0],
        ]);

        const result = clipLine(feature, [5, 0]);

        expect(result.geometry.coordinates[0][0]).toBeCloseTo(5);
        expect(result.geometry.coordinates.at(-1)).toEqual([20, 0]);
    });

    it('snaps the provided coordinate to the line before clipping', () => {
        const feature = lineString([
            [0, 0],
            [10, 0],
            [20, 0],
        ]);

        const result = clipLine(feature, [5, 5]);

        expect(result.geometry.coordinates[0][0]).toBeCloseTo(5);
        expect(result.geometry.coordinates[0][1]).toBeCloseTo(0);
        expect(result.geometry.coordinates.at(-1)).toEqual([20, 0]);
    });

    it('removes duplicate coordinates before clipping', () => {
        const feature = lineString([
            [0, 0],
            [10, 0],
            [10, 0],
            [20, 0],
        ]);

        const result = clipLine(feature, [5, 0]);

        expect(result.geometry.coordinates[0][0]).toBeCloseTo(5);
        expect(result.geometry.coordinates.at(-1)).toEqual([20, 0]);
    });

    it('returns a valid clipped line when clipping at the endpoint', () => {
        const feature = lineString([
            [0, 0],
            [10, 0],
            [20, 0],
        ]);

        const result = clipLine(feature, [20, 0]);

        expect(result.geometry.coordinates.every((c) => c[0] === 20)).toBe(
            true
        );
    });
});
