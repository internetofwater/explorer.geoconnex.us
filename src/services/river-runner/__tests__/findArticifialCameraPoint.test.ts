import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import {
    bearingBetween,
    findArtificialCameraPoint,
} from '@/services/river-runner/utils/findArtificialCameraPoint';

const TYPE = TestType.Utility;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: bearingBetween`, () => {
    it('calculates bearings between coordinates', () => {
        expect(bearingBetween([0, 0], [1, 0])).toBeCloseTo(90, 5);

        expect(bearingBetween([1, 0], [0, 0])).toBeCloseTo(-90, 5);

        expect(bearingBetween([0, 0], [0, 1])).toBeCloseTo(0, 5);

        expect(bearingBetween([0, 1], [0, 0])).toBeCloseTo(180, 5);
    });
});

describe(`${LABEL}: findArtificialCameraPoint`, () => {
    it('creates a point behind the target toward the origin', () => {
        const targetPoint: [number, number] = [0, 0];
        const originPoint: [number, number] = [1, 0];

        const result = findArtificialCameraPoint({
            distanceGap: 100,
            originPoint,
            targetPoint,
        });

        // Should move east from the target toward the origin.
        expect(result[0]).toBeGreaterThan(targetPoint[0]);
    });

    it('returns the target point when distanceGap is zero', () => {
        const targetPoint: [number, number] = [0, 0];

        expect(
            findArtificialCameraPoint({
                distanceGap: 0,
                originPoint: [1, 0],
                targetPoint,
            })
        ).toEqual(targetPoint);
    });
});
