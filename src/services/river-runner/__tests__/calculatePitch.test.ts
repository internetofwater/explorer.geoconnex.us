import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { calculatePitch } from '@/services/river-runner/utils/calculatePitch';

const TYPE = TestType.Utility;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: calculatePitch`, () => {
    it('returns 90 degrees when elevation is 0', () => {
        expect(calculatePitch(0, 1000)).toBe(90);
    });

    it('calculates pitch for a target above the camera', () => {
        expect(calculatePitch(100, 100)).toBeCloseTo(45, 5);
    });

    it('calculates steeper pitch angles for higher elevations', () => {
        expect(calculatePitch(1000, 100)).toBeCloseTo(5.710593, 5);
    });

    it('calculates shallower pitch angles for distant targets', () => {
        expect(calculatePitch(100, 1000)).toBeCloseTo(84.289407, 5);
    });

    it('returns 0 degrees when elevation equals infinite vertical view', () => {
        expect(calculatePitch(100, 0)).toBe(0);
    });
});
