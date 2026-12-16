'use client';
import Map from '@/app/components/Map';
import React, { useEffect, useRef } from 'react';
import {
    layerDefinitions,
    sourceConfigs,
    MAP_ID,
    BASEMAP,
    MAINSTEMS_SELECTED_COLOR,
    MAINSTEMS_SEARCH_COLOR,
} from '@/app/features/MainMap/config';
import {
    SourceId,
    LayerId,
    SubLayerId,
    TERRAIN_EXAGGERATION,
} from '@/app/features/MainMap/consts';
import { useMap } from '@/app/contexts/MapContexts';
import { useDispatch, useSelector } from 'react-redux';
import store, { AppDispatch } from '@/lib/state/store';
import {
    ExpressionSpecification,
    GeoJSONSource,
    LngLatBoundsLike,
    MapMouseEvent,
    Map as MapboxGLMap,
} from 'mapbox-gl';
import {
    getFilteredDatasets,
    setFilter,
    setLayerVisibility,
    setMapMoved,
} from '@/lib/state/main/slice';
import { MODE } from '@/lib/state/main/types';
import { createSummaryPoints } from '@/app/features/MainMap/utils';
import * as turf from '@turf/turf';
import { MainstemData } from '@/app/types';
import debounce from 'lodash.debounce';
import { loadingManager, notificationManager } from '@/managers/init';
import { LOADING_TYPE } from '@/lib/state/loading/types';
import { useAppSelector } from '@/lib/state/hooks';
import { setBBox, setTarget } from '@/lib/state/mainstem/slice';
import { useDatasetFit } from '@/app/hooks/useDatasetFit';
import { Feature, Point } from 'geojson';
import { useRiverRunnerLoader } from '@/app/hooks/useRiverRunnerLoader';
import { showPopup } from '@/app/features/RiverRunner/Popups/InitializationPopup/showPopup';
import {
    CLUSTER_TRANSITION_ZOOM,
    MAINSTEM_COLOR_EXPRESSION,
    LARGE_MAINSTEM_VISIBLE_ZOOM,
    MAINSTEM_WIDTH_EXPRESSION,
    EXTENT,
    REGISTERED_PREFIXES,
} from '@/app/features/MainMap/consts';
import { STATUS_TYPE } from '@/lib/state/river-runner/types';
import { NOTIFICATION_TYPE } from '@/lib/state/notifications/types';
import { useReferenceFeatureHighlight } from '@/app/hooks/useReferenceFeatureHighlight';

type Props = {
    accessToken: string;
};

/**
 * This component renders the main map for the application, allowing users to interact with all layers defined in config.tsx.
 * It handles all map events that interact with redux state, including clicks on mainstem and updates to the data in the cluster layer.
 *
 * Props:
 * - accessToken: string - The access token for the map service.
 *
 * @component
 */
export const MainMap: React.FC<Props> = (props) => {
    const { accessToken } = props;

    const { map, persistentPopup, hoverPopup, root, container } =
        useMap(MAP_ID);
    const dispatch: AppDispatch = useDispatch();

    const {
        searchResultIds,
        visibleLayers,
        hoverId,
        selectedBasemap,
        geocoderResult,
    } = useAppSelector((state) => state.main);

    const selected = useAppSelector((state) => state.mainstem.selected);
    const bbox = useAppSelector((state) => state.mainstem.bbox);

    const selectedMainstemId = selected?.id ?? null;

    const datasets = useSelector(getFilteredDatasets);

    useDatasetFit(map);
    useRiverRunnerLoader(map, persistentPopup, root, container, accessToken);
    useReferenceFeatureHighlight(map);

    const previousClusterIds = useRef('');
    const isMounted = useRef(true);

    const handleMapMove = () => {
        if (isMounted.current) {
            dispatch(setMapMoved(Date.now()));
        }
    };

    const isInRiverRunnerMode = () =>
        store.getState().main.mode === MODE.RiverRunner;

    const createSummaryLayer = () => {
        if (
            !map ||
            !map.isStyleLoaded() ||
            !map.isSourceLoaded(SourceId.AssociatedData)
        ) {
            return;
        }

        if (isInRiverRunnerMode()) {
            return;
        }

        const zoom = map.getZoom();
        // Start the summarization process 1 zoom level before the transition
        if (zoom >= CLUSTER_TRANSITION_ZOOM + 1) {
            const features = map.queryRenderedFeatures({
                layers: [SubLayerId.AssociatedDataClusters],
            });
            // Get unique ids
            const uniqueIds = new Set<number>(
                features.map(
                    (feature) => feature.properties!.cluster_id as number
                )
            );
            // Sort and convert to string
            const clusterIds = Array.from(uniqueIds).sort().join();
            // Check ids to prevent repeated spiderfy
            if (features.length && clusterIds !== previousClusterIds.current) {
                previousClusterIds.current = clusterIds;
                const source = map.getSource<GeoJSONSource>(
                    SourceId.AssociatedData
                );

                if (source) {
                    const loadingInstance = loadingManager.add(
                        'Creating summary points',
                        LOADING_TYPE.SummaryPoints
                    );
                    createSummaryPoints(map, source, features)
                        .catch((error: ErrorEvent) =>
                            console.error(
                                'Unable to create summary points for clusters: ',
                                clusterIds,
                                ', Error: ',
                                error
                            )
                        )
                        .finally(() => {
                            loadingManager.remove(loadingInstance);
                        });
                }
            }
        }
    };

    const waitForClusters = (
        map: MapboxGLMap,
        sourceId: string
    ): Promise<Feature[]> =>
        new Promise((resolve) => {
            const check = () => {
                const features = map
                    .querySourceFeatures(sourceId)
                    .filter((f) => f.properties?.cluster);

                if (features.length > 0) {
                    resolve(features);
                    return;
                }

                map.once('render', check);
            };

            check();
        });

    const loadDatasets = () => {
        if (
            !map ||
            !datasets ||
            !map.isStyleLoaded() ||
            !map.isSourceLoaded(SourceId.AssociatedData)
        ) {
            return;
        }

        if (isInRiverRunnerMode()) {
            return;
        }

        const loadingInstance = loadingManager.add(
            'Updating dataset cluster layer',
            LOADING_TYPE.Rendering
        );

        const clusterSource = map.getSource<GeoJSONSource>(
            SourceId.AssociatedData
        );

        if (clusterSource) {
            clusterSource.setData(datasets);

            void waitForClusters(map, SourceId.AssociatedData)
                .then((features) => {
                    const loadingInstance = loadingManager.add(
                        'Creating summary points',
                        LOADING_TYPE.SummaryPoints
                    );

                    createSummaryPoints(
                        map,
                        clusterSource,
                        features as Feature<Point>[]
                    )
                        .catch((error: ErrorEvent) =>
                            console.error(
                                'Unable to create summary points, Error: ',
                                error
                            )
                        )
                        .finally(() => {
                            // Summary points instance
                            loadingManager.remove(loadingInstance);
                        });
                })
                .finally(() => {
                    // Cluster source update instance
                    loadingManager.remove(loadingInstance);
                });
        }
    };

    const debouncedHandleMapMove = debounce(handleMapMove, 150);
    const debouncedCreateSummaryLayer = debounce(createSummaryLayer, 150);

    useEffect(() => {
        return () => {
            isMounted.current = false;
            debouncedHandleMapMove.cancel();
            debouncedCreateSummaryLayer.cancel();
        };
    }, []);

    useEffect(() => {
        if (!map) {
            return;
        }

        const handleInitialZoom = () => {
            const zoom = map.getZoom();

            if (!isInRiverRunnerMode() && zoom >= LARGE_MAINSTEM_VISIBLE_ZOOM) {
                dispatch(
                    setLayerVisibility({
                        [LayerId.Mainstems]: true,
                        [LayerId.MajorRivers]: false,
                    })
                );

                // Remove this listener after
                map.off('zoom', handleInitialZoom);
            }
        };

        map.on('zoom', handleInitialZoom);

        map.on('zoomend', debouncedCreateSummaryLayer);

        map.on('drag', debouncedCreateSummaryLayer);

        map.loadImage('/dot-marker.png', (error, image) => {
            if (error) throw error;
            if (!image) {
                throw new Error('Image not found: dot-marker.png');
            }
            map.addImage('observation-point', image);
        });
        map.loadImage('/dot-marker-alt.png', (error, image) => {
            if (error) throw error;
            if (!image) {
                throw new Error('Image not found: dot-marker-alt.png');
            }
            map.addImage('observation-point-center', image);
        });

        map.on('error', function (e) {
            console.error('ERROR: ', e);
        });

        map.on('click', [LayerId.Mainstems, SubLayerId.MainstemsGhost], (e) => {
            if (isInRiverRunnerMode()) {
                return;
            }

            const zoom = map.getZoom();
            if (
                zoom >= LARGE_MAINSTEM_VISIBLE_ZOOM &&
                !e.originalEvent.defaultPrevented
            ) {
                e.originalEvent.preventDefault();
                e.originalEvent.cancelBubble = true;

                const features = map.queryRenderedFeatures(e.point, {
                    layers: [LayerId.Mainstems, SubLayerId.MainstemsGhost],
                });

                if (features.length) {
                    const feature = features[0];
                    if (feature.properties) {
                        dispatch(setTarget(feature.properties as MainstemData));
                    }
                }
            }
        });
        map.on(
            'click',
            [
                LayerId.SummaryPoints,
                SubLayerId.SummaryPointsSiteName,
                SubLayerId.SummaryPointsTotal,
            ],
            (e) => {
                if (isInRiverRunnerMode()) {
                    return;
                }

                const features = map.queryRenderedFeatures(e.point, {
                    layers: [LayerId.SummaryPoints],
                });

                if (features.length) {
                    const feature = features[0];
                    if (feature.properties) {
                        // eslint-disable-line @typescript-eslint/no-floating-promises
                        const siteNamesString = feature.properties
                            .siteNames as string;
                        const siteNames = siteNamesString.split(', ');
                        dispatch(setFilter({ siteNames }));
                    }
                }
            }
        );

        // Allow the user to zoom into a boundary once from page load
        const HUC2BoundaryClickListener = (e: MapMouseEvent) => {
            if (isInRiverRunnerMode()) {
                return;
            }
            const feature = map.queryRenderedFeatures(e.point, {
                layers: [SubLayerId.HUC2ExplFill],
            })?.[0];
            if (feature) {
                const bbox = turf.bbox(feature) as LngLatBoundsLike;
                map.fitBounds(bbox);
            }
        };

        map.on('click', SubLayerId.HUC2ExplFill, HUC2BoundaryClickListener);

        map.on('moveend', debouncedHandleMapMove);
        map.on('zoomend', debouncedHandleMapMove);

        // Temp hack to force Vector Tile layers to reload without breaking cache
        map.on('style.load', () => {
            if (!map.hasImage('observation-point')) {
                map.loadImage('/dot-marker.png', (error, image) => {
                    if (error) throw error;
                    if (!image) {
                        throw new Error('Image not found: dot-marker.png');
                    }
                    map.addImage('observation-point', image);
                });
            }
            if (!map.hasImage('observation-point-center')) {
                map.loadImage('/dot-marker-alt.png', (error, image) => {
                    if (error) throw error;
                    if (!image) {
                        throw new Error('Image not found: dot-marker.png');
                    }
                    map.addImage('observation-point-center', image);
                });
            }
        });
    }, [map]);

    useEffect(() => {
        if (!map || !persistentPopup || !hoverPopup) {
            return;
        }

        map.on('zoom', () => {
            const zoom = map.getZoom();
            if (zoom < CLUSTER_TRANSITION_ZOOM && !isInRiverRunnerMode()) {
                persistentPopup.remove();
            }
        });
    }, [map]);

    useEffect(() => {
        if (!map || !persistentPopup || !root || !container) {
            return;
        }

        const handleClick = (e: MapMouseEvent) => {
            if (
                !isInRiverRunnerMode() ||
                store.getState().riverRunner.status !== STATUS_TYPE.External
            ) {
                return;
            }

            const features = map.queryRenderedFeatures(e.point, {
                layers: [SubLayerId.HUC2ExplFill],
            });

            if (features.length === 0) {
                notificationManager.show(
                    'This area is not currently available for River Runner.',
                    NOTIFICATION_TYPE.Error,
                    5000
                );
                return;
            }

            showPopup(map, e, root, container, persistentPopup);
        };

        map.on('click', handleClick);

        return () => {
            map.off('click', handleClick);
        };
    }, [map, persistentPopup, root, container]);

    useEffect(() => {
        if (!map) {
            return;
        }
        // If actively searching
        if (searchResultIds.length) {
            const opacityExpression: ExpressionSpecification = [
                'case',
                ['in', ['get', 'id'], ['literal', searchResultIds]],
                1,
                0.3, // Not In List
            ];

            map.setPaintProperty(
                LayerId.Mainstems,
                'line-opacity',
                opacityExpression
            );
            // Otherwise reset to original expression
        } else {
            map.setPaintProperty(LayerId.Mainstems, 'line-opacity', 1);
        }

        map.setPaintProperty(LayerId.Mainstems, 'line-color', [
            'case',
            ['==', ['get', 'id'], hoverId],
            MAINSTEMS_SELECTED_COLOR,
            ['==', ['get', 'id'], selectedMainstemId],
            MAINSTEMS_SELECTED_COLOR,
            ['in', ['get', 'id'], ['literal', searchResultIds]],
            MAINSTEMS_SEARCH_COLOR,
            MAINSTEM_COLOR_EXPRESSION,
        ]);

        map.setPaintProperty(LayerId.Mainstems, 'line-blur', [
            'case',
            ['==', ['get', 'id'], selectedMainstemId],
            1,
            0,
        ]);

        map.setPaintProperty(LayerId.Mainstems, 'line-width', [
            'case',
            ['==', ['get', 'id'], selectedMainstemId],
            4,
            MAINSTEM_WIDTH_EXPRESSION,
        ]);

        // Allow selected feature in highlight layer
        if (selectedMainstemId) {
            map.setFilter(LayerId.MainstemsHighlight, [
                '==',
                ['get', 'id'],
                selectedMainstemId,
            ]);
        } else {
            map.setFilter(LayerId.MainstemsHighlight, [
                '==',
                ['get', 'id'],
                null,
            ]);
        }
    }, [searchResultIds, selectedMainstemId, hoverId]);

    useEffect(() => {
        loadDatasets();
    }, [datasets]);

    useEffect(() => {
        if (!map) {
            return;
        }

        if (bbox) {
            const loadingInstance = loadingManager.add(
                'Fitting map instance to mainstem',
                LOADING_TYPE.Rendering
            );

            map.fitBounds(bbox);

            const handleMoveEnd = () => {
                // Give a slight delay to allow move events to process
                const loadEndTimeout = setTimeout(() => {
                    loadingManager.remove(loadingInstance);
                }, 250);

                return () => clearTimeout(loadEndTimeout);
            };

            map.once('moveend', handleMoveEnd);
            dispatch(setBBox(null));
        }
    }, [bbox]);

    useEffect(() => {
        if (!map) {
            return;
        }

        const prevStyle = map.getStyle();

        const customLayers = (prevStyle?.layers || []).filter((layer) =>
            REGISTERED_PREFIXES.some((p) => layer.id.startsWith(p))
        );

        const customSources = Object.entries(prevStyle?.sources || {}).filter(
            ([id]) => REGISTERED_PREFIXES.some((p) => id.startsWith(p))
        );

        const hasTerrain = Boolean(map.getTerrain());

        // Copy over all existing layers and sources when changing basemaps
        map.once('styledata', () => {
            for (const layer of customLayers) {
                if (map.getLayer(layer.id)) {
                    map.removeLayer(layer.id);
                }
            }

            for (const [id, source] of customSources) {
                const currentSource = map.getSource(id);

                if (!currentSource) {
                    map.addSource(id, source);
                } else {
                    map.removeSource(id);
                    map.addSource(id, source);
                }
            }

            for (const layer of customLayers) {
                if (!map.getLayer(layer.id)) {
                    map.addLayer(layer);
                }
            }
        });

        // Allow source to load fully before applying terrain
        map.once('idle', () => {
            if (hasTerrain) {
                map.setTerrain({
                    source: SourceId.Terrain,
                    exaggeration: TERRAIN_EXAGGERATION,
                });
            }
        });

        // This function does not respond to options as expected, diff
        // has the same behavior when set to true or false. It also expects
        // localFontFamily and localIdeographFontFamily to be included but not
        // config, which is in the spec while localFontFamily is not.
        // Opting to set diff to false to force a full update which aligns better
        // with the logic above
        map.setStyle(selectedBasemap, {
            diff: false,
            localFontFamily: undefined,
            localIdeographFontFamily: undefined,
        });
    }, [selectedBasemap]);

    useEffect(() => {
        if (!map) {
            return;
        }

        Object.entries(visibleLayers).forEach(([layerId, visible]) => {
            if (map.getLayer(layerId)) {
                const newVisibility = visible ? 'visible' : 'none';
                map.setLayoutProperty(layerId, 'visibility', newVisibility);
                if ([LayerId.Mainstems].includes(layerId as LayerId)) {
                    const ghostLayerId = layerId + '-ghost';
                    map.setLayoutProperty(
                        ghostLayerId,
                        'visibility',
                        newVisibility
                    );
                }
            }
        });
    }, [visibleLayers]);

    useEffect(() => {
        if (!map) {
            return;
        }

        const source = map.getSource(SourceId.GeocoderResult) as GeoJSONSource;

        if (!source) {
            return;
        }

        const feature = geocoderResult?.feature;

        source.setData({
            type: 'FeatureCollection',
            features: feature ? [feature] : [],
        });
    }, [map, geocoderResult]);

    return (
        <Map
            accessToken={accessToken}
            id={MAP_ID}
            sources={sourceConfigs}
            layers={layerDefinitions}
            options={{
                style: BASEMAP,
                projection: 'mercator',
                bounds: EXTENT,
                maxZoom: 20,
            }}
            controls={{
                navigationControl: true,
                scaleControl: true,
            }}
        />
    );
};

export default MainMap;
