import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { pathDistance } from '@/services/river-runner/utils/pathDistance';

const TYPE = TestType.Utility;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: pathDistance`, () => {
    it('calculates path distances', () => {
        expect(
            pathDistance([
                [0, 0],
                [0, 1],
            ])
        ).toBeCloseTo(111.195, 2);

        expect(
            pathDistance([
                [0, 0],
                [0, 1],
                [0, 2],
            ])
        ).toBeCloseTo(222.39, 2);

        expect(
            pathDistance([
                [0, 0],
                [0, 0],
            ])
        ).toBe(0);
    });
});
