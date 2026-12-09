import { GeoJSONFeature } from 'mapbox-gl';
import { Position } from 'geojson';
import { featureDistance } from '@/services/river-runner/utils/featureDistance';

export const findNearestFeature = (
    position: Position,
    features: GeoJSONFeature[]
): GeoJSONFeature | undefined => {
    let nearest: GeoJSONFeature | undefined;
    let shortestDistance = Infinity;

    for (const feature of features) {
        const d = featureDistance(position, feature);

        if (d < shortestDistance) {
            shortestDistance = d;
            nearest = feature;
        }
    }

    return nearest;
};
