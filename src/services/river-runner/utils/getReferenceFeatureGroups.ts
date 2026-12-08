import { GeoJSONFeature, LayerSpecification } from 'mapbox-gl';
import { TFeaturePair, TReferenceFeatureGroups } from '../types';
import { Feature } from 'geojson';

// TODO: find proper location for this function
export const isTFeaturePair = (
    feature: GeoJSONFeature | TFeaturePair
): feature is TFeaturePair => {
    return 'fill' in feature && 'outline' in feature;
};

export const getFeatureId = (feature: GeoJSONFeature | Feature) => {
    return String(feature?.properties?.['fid']);
};

export const getLayerId = (layer: LayerSpecification | undefined) => {
    return layer ? String(layer.source) : '';
};

export const getReferenceFeatureGroups = (
    features: GeoJSONFeature[]
): TReferenceFeatureGroups => {
    const polygonLayers: Record<string, Partial<TFeaturePair>[]> = {};
    const pointLayers: Record<string, GeoJSONFeature[]> = {};

    for (const f of features) {
        if (!f.layer || !getLayerId(f.layer)) {
            continue;
        }

        // TODO: this adds a dependency on vector layers
        const id = getLayerId(f.layer);

        if (!id) {
            console.warn('Unable to locate identifier for: ', f.layer);
            continue;
        }

        const polygonLayerFeatures = polygonLayers[id];
        const pointLayerFeatures = pointLayers[id];
        if (polygonLayerFeatures) {
            const isFillLayer = f.layer.type === 'fill';

            let isNew = true;
            for (const pair of polygonLayerFeatures) {
                if (isFillLayer) {
                    if (
                        pair.outline &&
                        getFeatureId(pair.outline) === getFeatureId(f) &&
                        !(
                            pair.fill &&
                            getFeatureId(pair.fill) === getFeatureId(f)
                        )
                    ) {
                        pair.fill = structuredClone(f);
                        isNew = false;
                    }
                } else {
                    if (
                        pair.fill &&
                        getFeatureId(pair.fill) === getFeatureId(f) &&
                        !(
                            pair.outline &&
                            getFeatureId(pair.outline) === getFeatureId(f)
                        )
                    ) {
                        pair.outline = structuredClone(f);
                        isNew = false;
                    }
                }
            }

            if (isNew) {
                polygonLayerFeatures.push(
                    isFillLayer
                        ? {
                              fill: structuredClone(f),
                          }
                        : {
                              outline: structuredClone(f),
                          }
                );
            }
        } else if (pointLayerFeatures) {
            if (
                !pointLayerFeatures.some(
                    (pl) => getFeatureId(pl) === getFeatureId(f)
                )
            ) {
                pointLayerFeatures.push(f);
            }
        } else {
            switch (f.layer.type) {
                case 'circle':
                    pointLayers[id] = [structuredClone(f)];
                    break;
                case 'fill':
                    polygonLayers[id] = [
                        {
                            fill: structuredClone(f),
                        },
                    ];
                    break;
                case 'line':
                    polygonLayers[id] = [
                        {
                            outline: structuredClone(f),
                        },
                    ];
                    break;
                default:
                    console.warn(
                        `Layer type: ${f.layer.type}, is not currently supported`
                    );
                    break;
            }
        }
    }

    return {
        polygonLayers: Object.fromEntries(
            Object.entries(polygonLayers).map(([key, pairs]) => [
                key,
                pairs.filter(
                    (pair): pair is TFeaturePair =>
                        !!pair.fill && !!pair.outline
                ),
            ])
        ),
        pointLayers,
    };
};
