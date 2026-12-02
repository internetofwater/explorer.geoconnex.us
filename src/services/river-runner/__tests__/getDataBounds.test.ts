import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { getDataBounds } from '@/services/river-runner/utils/getDataBounds';

const TYPE = TestType.Utility;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: getDataBounds`, () => {
    it('calculates bounds from a coordinate path', () => {
        expect(
            getDataBounds([
                [0, 0],
                [10, 20],
                [5, 15],
            ])
        ).toEqual([
            [0, 0],
            [10, 20],
        ]);
    });

    it('handles a single coordinate', () => {
        expect(getDataBounds([[5, 10]])).toEqual([
            [5, 10],
            [5, 10],
        ]);
    });

    it('handles negative coordinates', () => {
        expect(
            getDataBounds([
                [-10, -20],
                [5, 15],
                [-5, 10],
            ])
        ).toEqual([
            [-10, -20],
            [5, 15],
        ]);
    });

    it('is independent of coordinate order', () => {
        expect(
            getDataBounds([
                [10, 20],
                [0, 0],
                [5, 15],
            ])
        ).toEqual([
            [0, 0],
            [10, 20],
        ]);
    });
});
