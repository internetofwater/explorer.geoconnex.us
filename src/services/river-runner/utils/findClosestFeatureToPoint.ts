import { point, pointToLineDistance } from '@turf/turf';
import {
    Feature,
    FeatureCollection,
    GeoJsonProperties,
    LineString,
    Position,
} from 'geojson';

export const findClosestFeatureToPoint = <V extends GeoJsonProperties>(
    position: Position,
    featureCollection: FeatureCollection<LineString, V>
): Feature<LineString, V> | undefined => {
    if (featureCollection.features.length === 1) {
        return featureCollection.features[0];
    }

    const pos = point(position);

    let closestFeature: Feature<LineString, V> | undefined;
    let shortestDistance = Infinity;

    for (const feature of featureCollection.features) {
        const distance = pointToLineDistance(pos, feature);

        if (distance < shortestDistance) {
            shortestDistance = distance;
            closestFeature = feature;
        }
    }

    return closestFeature;
};
