import { Position } from 'geojson';
import { GeoJSONFeature } from 'mapbox-gl';
import { featureDistance } from '@/services/river-runner/utils/featureDistance';

export const sortFeaturesByDistance = (
    position: Position,
    features: GeoJSONFeature[]
): string[] => {
    return [...features]
        .sort(
            (a, b) =>
                featureDistance(position, a) - featureDistance(position, b)
        )
        .map((f) => String(f.id) ?? '');
};
