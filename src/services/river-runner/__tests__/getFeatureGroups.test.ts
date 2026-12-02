import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';
import { getDataBounds } from '@/services/river-runner/utils/getDataBounds';
import { featureCollection, lineString } from '@turf/turf';
import { getFeatureGroups } from '../utils/getFeatureGroups';
import { MainstemData } from '@/app/types';
import { LineString } from 'geojson';

const TYPE = TestType.Utility;

const LABEL = getTestTypeLabel(TYPE);

describe(`${LABEL}: getFeatureGroups`, () => {
    it('creates a river group for each unique fid', () => {
        const result = getFeatureGroups(
            featureCollection<LineString, MainstemData>([
                lineString(
                    [
                        [0, 0],
                        [1, 0],
                    ],
                    {
                        fid: 'mississippi',
                        name_at_outlet: 'Mississippi River',
                        outlet_drainagearea_sqkm: 100,
                        lengthkm: 100,
                        id: '1',
                    } as unknown as MainstemData
                ),
                lineString(
                    [
                        [1, 0],
                        [2, 0],
                    ],
                    {
                        fid: 'missouri',
                        name_at_outlet: 'Missouri River',
                        outlet_drainagearea_sqkm: 50,
                        lengthkm: 50,
                        id: '2',
                    } as unknown as MainstemData
                ),
            ])
        );

        expect(result).toHaveLength(2);
        expect(result[0].name).toBe('Mississippi River');
        expect(result[1].name).toBe('Missouri River');
    });

    it('uses URI when name_at_outlet is empty', () => {
        const result = getFeatureGroups(
            featureCollection<LineString, MainstemData>([
                lineString(
                    [
                        [0, 0],
                        [1, 0],
                    ],
                    {
                        fid: 'river',
                        name_at_outlet: '',
                        outlet_drainagearea_sqkm: 1,
                        lengthkm: 10,
                        id: 'abc123',
                    } as unknown as MainstemData
                ),
            ])
        );

        expect(result[0].name).toBe('URI: abc123');
    });

    it('stops processing after stream level 1 feature', () => {
        const result = getFeatureGroups(
            featureCollection<LineString, MainstemData>([
                lineString(
                    [
                        [0, 0],
                        [1, 0],
                    ],
                    {
                        fid: 'a',
                        name_at_outlet: 'A',
                        outlet_drainagearea_sqkm: 10,
                        lengthkm: 10,
                        id: '1',
                    } as unknown as MainstemData
                ),
                lineString(
                    [
                        [1, 0],
                        [2, 0],
                    ],
                    {
                        fid: 'b',
                        name_at_outlet: 'B',
                        outlet_drainagearea_sqkm: 1,
                        lengthkm: 10,
                        id: '2',
                    } as unknown as MainstemData
                ),
                lineString(
                    [
                        [2, 0],
                        [3, 0],
                    ],
                    {
                        fid: 'c',
                        name_at_outlet: 'C',
                        outlet_drainagearea_sqkm: 50,
                        lengthkm: 10,
                        id: '3',
                    } as unknown as MainstemData
                ),
            ])
        );

        expect(result.map((r) => r.name)).toEqual(['A', 'B']);
    });

    it('assigns stop points to intermediate features', () => {
        const result = getFeatureGroups(
            featureCollection<LineString, MainstemData>([
                lineString(
                    [
                        [0, 0],
                        [1, 0],
                    ],
                    {
                        fid: 'a',
                        name_at_outlet: 'A',
                        outlet_drainagearea_sqkm: 2,
                        lengthkm: 10,
                        id: '1',
                    } as unknown as MainstemData
                ),
                lineString(
                    [
                        [1, 0],
                        [2, 0],
                    ],
                    {
                        fid: 'b',
                        name_at_outlet: 'B',
                        outlet_drainagearea_sqkm: 1,
                        lengthkm: 10,
                        id: '2',
                    } as unknown as MainstemData
                ),
            ])
        );

        expect(result[0].stop_point).toBe(result[1].progress);
        expect(result[1].stop_point).toBeNull();
    });
});
