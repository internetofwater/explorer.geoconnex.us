import {
    point,
    distance,
    pointToLineDistance,
    booleanPointInPolygon,
    centroid,
} from '@turf/turf';
import { GeoJSONFeature } from 'mapbox-gl';
import { Feature, Geometry, LineString, Polygon, Position } from 'geojson';

export const featureDistance = (
    position: Position,
    feature: GeoJSONFeature
): number => {
    const pt = point(position);

    switch (feature.geometry.type) {
        case 'Point':
            return distance(pt, point(feature.geometry.coordinates));

        case 'LineString':
            return pointToLineDistance(pt, feature as Feature<LineString>, {
                units: 'kilometers',
            });

        case 'Polygon':
            return booleanPointInPolygon(pt, feature as Feature<Polygon>)
                ? 0
                : distance(pt, centroid(feature as Feature<Geometry>));

        default:
            return Infinity;
    }
};
