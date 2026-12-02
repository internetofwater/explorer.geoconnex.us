import { featureCollection, lineString } from '@turf/turf';

import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { findClosestFeatureToPoint } from '@/services/river-runner/utils/findClosestFeatureToPoint';
import { LineString } from 'geojson';

const TYPE = TestType.Utility;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: findClosestFeatureToPoint`, () => {
    it('returns the only feature when the collection contains one feature', () => {
        const feature = lineString([
            [0, 0],
            [10, 0],
        ]);

        const collection = featureCollection([feature]);

        expect(findClosestFeatureToPoint([100, 100], collection)).toBe(feature);
    });

    it('returns the feature closest to the provided point', () => {
        const west = lineString(
            [
                [0, 0],
                [0, 10],
            ],
            { id: 'west' }
        );

        const east = lineString(
            [
                [100, 0],
                [100, 10],
            ],
            { id: 'east' }
        );

        const collection = featureCollection([west, east]);

        const result = findClosestFeatureToPoint([1, 5], collection);

        expect(result).toBe(west);
        expect(result?.properties?.id).toBe('west');
    });

    it('returns undefined when the collection is empty', () => {
        const collection = featureCollection<LineString>([]);

        expect(findClosestFeatureToPoint([0, 0], collection)).toBeUndefined();
    });

    it('returns the closest feature when multiple features are present', () => {
        const first = lineString(
            [
                [0, 0],
                [0, 10],
            ],
            { id: 'first' }
        );

        const second = lineString(
            [
                [10, 0],
                [10, 10],
            ],
            { id: 'second' }
        );

        const third = lineString(
            [
                [20, 0],
                [20, 10],
            ],
            { id: 'third' }
        );

        const collection = featureCollection([first, second, third]);

        const result = findClosestFeatureToPoint([11, 5], collection);

        expect(result?.properties?.id).toBe('second');
    });
});
