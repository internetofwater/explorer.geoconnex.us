import {
    BasemapId,
    CustomListenerFunction,
    LayerType,
    MainLayerDefinition,
    SourceConfig,
    Sources,
} from '@/app/components/Map/types';
import { Feature, LineString, Point } from 'geojson';
import {
    DataDrivenPropertyValueSpecification,
    GeoJSONSource,
    LayerSpecification,
    Map,
    Popup,
} from 'mapbox-gl';
import { basemaps } from '@/app/components/Map/consts';
import { huc02Centers } from '@/data/huc02Centers';
import { getLineTracingEvent } from '@/app/features/MainMap/utils';
import { Root } from 'react-dom/client';
// import store from '@/lib/state/store';
// import { MODE } from '@/lib/state/main/slice';
import {
    CLUSTER_TRANSITION_ZOOM,
    GHOST_SUFFIX,
    HUC_FILTER_EXPRESSION,
    MAINSTEM_COLOR_EXPRESSION,
    MAINSTEM_DRAINAGE_PROPERTY,
    MAINSTEM_FILTER,
    MAINSTEM_GHOST_WIDTH_EXPRESSION,
    LARGE_MAINSTEM_VISIBLE_ZOOM,
    MAINSTEM_WIDTH_EXPRESSION,
} from '@/app/features/MainMap/consts';
import { getDefaultGeojson } from '@/lib/state/utils';

export const MAP_ID = 'main';

export const BASEMAP = basemaps[BasemapId.Dark];

const APPLICATION_PREFIX = 'expl-application';

export const REGISTERED_PREFIXES = [APPLICATION_PREFIX] as const;

export enum SourceId {
    Mainstems = `${APPLICATION_PREFIX}-mainstems_v3`,
    MajorRivers = `${APPLICATION_PREFIX}-major-rivers-source`,
    HUC2Boundaries = `${APPLICATION_PREFIX}-hu02`,
    States = `${APPLICATION_PREFIX}-states`,
    AssociatedData = `${APPLICATION_PREFIX}-associated-data-source`,
    HUC2GeoJSON = `${APPLICATION_PREFIX}-huc-02-geojson`,
    SummaryPoints = `${APPLICATION_PREFIX}-summary-points`,
    GeocoderResult = `${APPLICATION_PREFIX}-geocoder-result-source`,
    RiverRunnerFlowlines = `${APPLICATION_PREFIX}-river-runner-flowlines-source`,
}

export enum LayerId {
    Mainstems = `${APPLICATION_PREFIX}-mainstems-layer`,
    HUC2Boundaries = `${APPLICATION_PREFIX}-huc-2-boundaries`,
    MajorRivers = `${APPLICATION_PREFIX}-major-rivers`,
    AssociatedData = `${APPLICATION_PREFIX}-associated-data`,
    SummaryPoints = `${APPLICATION_PREFIX}-summary-points`,
    States = `${APPLICATION_PREFIX}-states-layer`,
    MainstemsHighlight = `${APPLICATION_PREFIX}-mainstems-highlight`,
    GeocoderResultLine = `${APPLICATION_PREFIX}-geocoder-result-line`,
    GeocoderResultCircle = `${APPLICATION_PREFIX}-geocoder-result-circle`,
    RiverRunnerFlowlines = `${APPLICATION_PREFIX}-river-runner-flowlines`,
}

export enum SubLayerId {
    MainstemsGhost = LayerId.Mainstems + GHOST_SUFFIX,
    HUC2BoundaryLabels = `${APPLICATION_PREFIX}-huc-2-boundaries-labels`,
    HUC2BoundaryFill = `${APPLICATION_PREFIX}-huc-2-boundaries-Fill`,
    AssociatedDataClusters = `${APPLICATION_PREFIX}-associated-data-clusters`,
    AssociatedDataClusterCount = `${APPLICATION_PREFIX}-associated-data-cluster-count`,
    AssociatedDataUnclustered = `${APPLICATION_PREFIX}-associated-data-unclustered-point`,
    SummaryPointsSiteName = `${APPLICATION_PREFIX}-summary-points-site-name`,
    SummaryPointsTotal = `${APPLICATION_PREFIX}-summary-points-site-total`,
    RiverRunnerFlowlinesMain = `${APPLICATION_PREFIX}-river-runner-flowlines-main`,
    RiverRunnerFlowlinesOutline = `${APPLICATION_PREFIX}-river-runner-flowlines-outline`,
    RiverRunnerFlowlinesHighlight = `${APPLICATION_PREFIX}-river-runner-flowlines-highlight`,
}

export const allLayerIds = [
    ...Object.values(LayerId),
    ...Object.values(SubLayerId),
];

/**********************************************************************
 * Define the various datasources this map will use
 **********************************************************************/

/**
 * Configurations for sources in the map. Supports GeoJSON, VectorTile, and Esri Feature Service sources
 *
 * @constant
 */
export const sourceConfigs: SourceConfig[] = [
    {
        id: SourceId.Mainstems,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/mainstems_v3/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 10,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-124.707777, 25.190876, -67.05824, 49.376613],
        },
    },
    {
        id: SourceId.AssociatedData,
        type: Sources.GeoJSON,
        definition: {
            type: 'geojson',
            data: getDefaultGeojson(),
            cluster: true,
            clusterMaxZoom: 20, // Max zoom to cluster points on
            clusterRadius: 50,
        },
    },
    {
        id: SourceId.HUC2Boundaries,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/hu02/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 10,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-179.229468, -14.42442, 179.856484, 71.439451],
        },
    },
    {
        id: SourceId.SummaryPoints,
        type: Sources.GeoJSON,
        definition: {
            type: 'geojson',
            data: getDefaultGeojson(),
            cluster: false,
        },
    },
    {
        id: SourceId.States,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/states/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-179.148909, -14.548699, 179.77847011250077, 71.365162],
        },
    },
    {
        id: SourceId.HUC2GeoJSON,
        type: Sources.GeoJSON,
        definition: {
            type: 'geojson',
            data: huc02Centers,
            cluster: false,
        },
    },
    {
        id: SourceId.GeocoderResult,
        type: Sources.GeoJSON,
        definition: {
            type: 'geojson',
            data: getDefaultGeojson(),
            cluster: false,
        },
    },
    {
        id: SourceId.RiverRunnerFlowlines,
        type: Sources.GeoJSON,
        definition: {
            type: 'geojson',
            data: getDefaultGeojson(),
            cluster: false,
            lineMetrics: true,
        },
    },
];

/**********************************************************************
 * Create helper functions to group layer logic
 **********************************************************************/
/**
 * Returns the display name for a given layer or sublayer based on its identifier.
 *
 * Parameters:
 * - layerId: LayerId | SubLayerId - The identifier for the layer or sublayer.
 *
 * Returns:
 * - string - The display name for the specified layer or sublayer.
 *
 * @function
 */
export const getLayerName = (layerId: LayerId | SubLayerId): string => {
    switch (layerId) {
        case LayerId.Mainstems:
            return 'Mainstems';
        case LayerId.MajorRivers:
            return 'Major Rivers';
        case LayerId.HUC2Boundaries:
            return 'HUC2 Boundaries';
        case SubLayerId.HUC2BoundaryLabels:
            return 'Labels';
        case SubLayerId.HUC2BoundaryFill:
            return 'HUC2 Boundaries';
        case LayerId.AssociatedData:
            return 'Associated Data';
        case SubLayerId.AssociatedDataClusters:
            return 'Dataset Clusters';
        default:
            return '';
    }
};

export const MAINSTEMS_SEARCH_COLOR = '#FAC60F';
export const MAINSTEMS_SELECTED_COLOR = '#F500FF';

export const GEOCODER_COLOR = '#4CAF50';

/**
 * Returns the color for a given layer or sublayer based on its identifier.
 * It defines the color values for each layer, including special cases for data-driven properties.
 *
 * Parameters:
 * - id: LayerId | SubLayerId - The identifier for the layer or sublayer.
 *
 * Returns:
 * - DataDrivenPropertyValueSpecification<string> - The color value or expression for the specified layer or sublayer.
 *
 * @function
 */
export const getLayerColor = (
    id: LayerId | SubLayerId
): DataDrivenPropertyValueSpecification<string> => {
    switch (id) {
        case LayerId.Mainstems:
            return '#7A9939';
        case LayerId.MajorRivers:
            return '#536663';
        case LayerId.HUC2Boundaries:
            return '#FFF';
        case LayerId.AssociatedData:
            return ''; // Special case, no parent layer def
        case LayerId.GeocoderResultLine:
        case LayerId.GeocoderResultCircle:
            return GEOCODER_COLOR;
        case SubLayerId.AssociatedDataClusters:
            return [
                'step',
                ['coalesce', ['get', 'point_count'], 0],
                '#91bfdb', // Less than 50
                50,
                '#ffffbf', // GTE 50
                200,
                '#fc8d59', // GTE 200
            ];
        case SubLayerId.AssociatedDataClusterCount:
            return '#000';
        case SubLayerId.AssociatedDataUnclustered:
            return '#1C76CA';
        case LayerId.SummaryPoints:
            return '#1C76CA';

        default:
            return '#FFF';
    }
};

/**
 * Returns the configuration for a given layer or sublayer in the map.
 * It defines the properties such as id, type, source, layout, filter, and paint for each layer.
 *
 * Parameters:
 * - id: LayerId | SubLayerId - The identifier for the layer or sublayer.
 *
 * Returns:
 * - LayerSpecification | null - The configuration object for the specified layer or sublayer, or null if no configuration is needed.
 *
 * @function
 */
export const getLayerConfig = (
    id: LayerId | SubLayerId
): null | LayerSpecification => {
    // Group layer and sublayer configurations together
    switch (id) {
        case LayerId.Mainstems:
            return {
                id: LayerId.Mainstems,
                type: LayerType.Line,
                source: SourceId.Mainstems,
                'source-layer': 'mainstems_v3',
                filter: MAINSTEM_FILTER,
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                    'line-sort-key': ['get', MAINSTEM_DRAINAGE_PROPERTY],
                },
                paint: {
                    'line-color': MAINSTEM_COLOR_EXPRESSION,
                    'line-width': MAINSTEM_WIDTH_EXPRESSION,
                },
            };

        case SubLayerId.MainstemsGhost:
            return {
                id: SubLayerId.MainstemsGhost,
                type: LayerType.Line,
                source: SourceId.Mainstems,
                'source-layer': 'mainstems_v3',
                filter: MAINSTEM_FILTER,
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                    'line-sort-key': ['get', MAINSTEM_DRAINAGE_PROPERTY],
                },
                paint: {
                    'line-opacity': 0,
                    'line-color': '#FFF',
                    'line-width': MAINSTEM_GHOST_WIDTH_EXPRESSION,
                },
            };

        case LayerId.MainstemsHighlight:
            return {
                id: LayerId.MainstemsHighlight,
                type: LayerType.Line,
                source: SourceId.Mainstems,
                'source-layer': 'mainstems_v3',
                // Filter all features out by default
                filter: ['==', ['get', 'id'], null],
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'visible',
                },
                paint: {
                    'line-width': 12,
                    'line-blur': 3,
                    'line-color': MAINSTEMS_SELECTED_COLOR,
                },
            };
        case LayerId.MajorRivers:
            return {
                id: LayerId.MajorRivers,
                type: LayerType.Line,
                source: SourceId.Mainstems,
                'source-layer': 'mainstems_v3',
                filter: ['>=', ['get', 'outlet_drainagearea_sqkm'], 50000],
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                },
                paint: {
                    'line-opacity': ['step', ['zoom'], 0.6, 7, 0.1],
                    'line-color': getLayerColor(LayerId.MajorRivers),
                    'line-width': 4,
                },
            };
        case LayerId.HUC2Boundaries:
            return {
                id: LayerId.HUC2Boundaries,
                type: LayerType.Line,
                source: SourceId.HUC2Boundaries,
                'source-layer': 'hu02',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(LayerId.HUC2Boundaries),
                    'line-width': 3,
                },
                filter: HUC_FILTER_EXPRESSION,
            };
        case SubLayerId.HUC2BoundaryLabels:
            return {
                id: SubLayerId.HUC2BoundaryLabels,
                type: LayerType.Symbol,
                source: SourceId.HUC2GeoJSON,
                layout: {
                    'text-field': ['get', 'name'],
                    'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
                    'text-size': 18,
                    'text-allow-overlap': true,
                    'text-ignore-placement': true,
                },
                paint: {
                    'text-color': getLayerColor(LayerId.HUC2Boundaries),
                    'text-opacity': 0,
                    'text-halo-blur': 1,
                    'text-halo-color': '#000000',
                    'text-halo-width': 2,
                },
            };
        case SubLayerId.HUC2BoundaryFill:
            return {
                id: SubLayerId.HUC2BoundaryFill,
                type: LayerType.Fill,
                source: SourceId.HUC2Boundaries,
                'source-layer': 'hu02',
                paint: {
                    'fill-color': '#000',
                    'fill-opacity': 0,
                },
                filter: HUC_FILTER_EXPRESSION,
            };
        case LayerId.AssociatedData:
            return null;
        case SubLayerId.AssociatedDataClusters:
            return {
                id: SubLayerId.AssociatedDataClusters,
                type: LayerType.Circle,
                source: SourceId.AssociatedData,
                // filter: ['has', 'point_count'],
                paint: {
                    'circle-color': getLayerColor(
                        SubLayerId.AssociatedDataClusters
                    ),
                    'circle-radius': [
                        'step',
                        ['coalesce', ['get', 'point_count'], 0],
                        20,
                        5,
                        30,
                        10,
                        40,
                    ],
                    'circle-opacity': [
                        'step',
                        ['zoom'],
                        1,
                        CLUSTER_TRANSITION_ZOOM - 1,
                        0,
                    ],
                },
            };
        case SubLayerId.AssociatedDataClusterCount:
            return {
                id: SubLayerId.AssociatedDataClusterCount,
                type: LayerType.Symbol,
                source: SourceId.AssociatedData,
                layout: {
                    'text-field': [
                        'coalesce',
                        ['get', 'point_count_abbreviated'],
                        '1',
                    ],
                    'text-font': [
                        'DIN Offc Pro Medium',
                        'Arial Unicode MS Bold',
                    ],
                    'text-size': 12,
                    'text-allow-overlap': true,
                    'text-ignore-placement': true,
                },
                paint: {
                    'text-color': getLayerColor(
                        SubLayerId.AssociatedDataClusterCount
                    ),
                    'text-opacity': [
                        'step',
                        ['zoom'],
                        1,
                        CLUSTER_TRANSITION_ZOOM - 1,
                        0,
                    ],
                },
            };
        case SubLayerId.AssociatedDataUnclustered:
            return {
                id: SubLayerId.AssociatedDataUnclustered,
                type: LayerType.Symbol,
                source: SourceId.AssociatedData,
                filter: ['!', ['has', 'point_count']],
                paint: {
                    'icon-color': getLayerColor(
                        SubLayerId.AssociatedDataUnclustered
                    ),
                    'icon-opacity': 1,
                },
                layout: {
                    'icon-image': 'observation-point-center',
                    'icon-size': 1,
                },
            };

        case LayerId.SummaryPoints:
            return {
                id: LayerId.SummaryPoints,
                type: LayerType.Circle,
                source: SourceId.SummaryPoints,
                paint: {
                    'circle-color': getLayerColor(LayerId.SummaryPoints),
                    'circle-opacity': [
                        'step',
                        ['zoom'],
                        0,
                        CLUSTER_TRANSITION_ZOOM,
                        1,
                    ],
                    'circle-radius': 20,
                    'circle-stroke-width': 2,
                    'circle-stroke-color': '#FFF',
                    'circle-stroke-opacity': [
                        'step',
                        ['zoom'],
                        0,
                        CLUSTER_TRANSITION_ZOOM,
                        1,
                    ],
                },

                layout: {},
            };
        case SubLayerId.SummaryPointsSiteName:
            return {
                id: SubLayerId.SummaryPointsSiteName,
                type: LayerType.Symbol,
                source: SourceId.SummaryPoints,
                layout: {
                    'text-field': ['get', 'siteNames'],
                    'text-size': 14,
                    'text-offset': [
                        'interpolate',
                        ['linear'],
                        ['length', ['get', 'siteNames']],
                        1,
                        [0, -2.2], // 0 characters
                        30,
                        [0, -3.8], // 27 characters
                        60,
                        [0, -4], // 54 characters
                    ], // Positions the label above the point
                    'text-anchor': 'top',
                    'text-font': [
                        'DIN Offc Pro Medium',
                        'Arial Unicode MS Bold',
                    ],
                    'text-max-width': 30,
                    'icon-allow-overlap': true,
                    'icon-ignore-placement': true,
                },
                paint: {
                    'text-color': '#000000',
                    'text-halo-color': '#FFFFFF',
                    'text-halo-width': 2,
                    'text-opacity': [
                        'step',
                        ['zoom'],
                        0,
                        CLUSTER_TRANSITION_ZOOM,
                        1,
                    ],
                },
            };
        case SubLayerId.SummaryPointsTotal:
            return {
                id: SubLayerId.SummaryPointsTotal,
                type: LayerType.Symbol,
                source: SourceId.SummaryPoints,
                layout: {
                    'text-field': ['get', 'totalDatasets'],
                    'text-size': 14,
                    'text-font': [
                        'DIN Offc Pro Medium',
                        'Arial Unicode MS Bold',
                    ],
                    'text-allow-overlap': true,
                    'text-ignore-placement': true,
                },
                paint: {
                    'text-color': '#FFFFFF',
                    'text-opacity': [
                        'step',
                        ['zoom'],
                        0,
                        CLUSTER_TRANSITION_ZOOM - 1,
                        1,
                    ],
                },
            };

        case LayerId.GeocoderResultLine:
            return {
                id: LayerId.GeocoderResultLine,
                type: LayerType.Line,
                source: SourceId.GeocoderResult,
                filter: [
                    'any',
                    ['==', ['geometry-type'], 'LineString'],
                    ['==', ['geometry-type'], 'Polygon'],
                ],
                paint: {
                    'line-color': getLayerColor(LayerId.GeocoderResultLine),
                    'line-width': 4,
                },
            };
        case LayerId.GeocoderResultCircle:
            return {
                id: LayerId.GeocoderResultCircle,
                type: LayerType.Circle,
                source: SourceId.GeocoderResult,
                filter: ['==', ['geometry-type'], 'Point'],
                paint: {
                    'circle-color': getLayerColor(LayerId.GeocoderResultCircle),
                    'circle-radius': 6,
                },
            };
        case SubLayerId.RiverRunnerFlowlinesMain:
            return {
                id: SubLayerId.RiverRunnerFlowlinesMain,
                type: LayerType.Line,
                source: SourceId.RiverRunnerFlowlines,
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                },
                paint: {
                    'line-color': '#6BC5D2',
                    'line-gradient': [
                        'interpolate',
                        ['linear'],
                        ['line-progress'],
                        0,
                        '#6BC5D2',
                        0.5,
                        '#7AD1DB',
                        1,
                        '#5DAFBE',
                    ],
                    'line-width': 15,

                    // 'line-width': 80,
                    'line-blur': 0.5,
                },
            };
        case SubLayerId.RiverRunnerFlowlinesOutline:
            return {
                id: SubLayerId.RiverRunnerFlowlinesOutline,
                type: LayerType.Line,
                source: SourceId.RiverRunnerFlowlines,
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                },
                paint: {
                    // 'line-color': '#0F0',
                    'line-color': '#4A7885',
                    // 'line-width': 85,
                    'line-width': 20,
                    'line-opacity': 0.8,
                    'line-blur': 1.25,
                },
            };
        case SubLayerId.RiverRunnerFlowlinesHighlight:
            return {
                id: SubLayerId.RiverRunnerFlowlinesHighlight,
                type: LayerType.Line,
                source: SourceId.RiverRunnerFlowlines,
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                },
                paint: {
                    'line-color': '#BCEBF2',
                    // 'line-color': '#F00',
                    'line-width': 8,
                    'line-opacity': 0.6,
                },
            };
        case LayerId.States:
            return {
                id: LayerId.States,
                type: LayerType.Fill,
                source: SourceId.States,
                'source-layer': SourceId.States,
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };
        default:
            return null;
    }
};

let hoverOnCluster = false;

// Define and hover functions with curry-ed map and popup objects
export const getLayerHoverFunction = (
    id: LayerId | SubLayerId
): CustomListenerFunction => {
    return (
        map: Map,
        hoverPopup: Popup,
        persistentPopup: Popup,
        root: Root,
        container: HTMLDivElement
    ) => {
        switch (id) {
            case SubLayerId.MainstemsGhost:
                return (e) =>
                    getLineTracingEvent(e, map, hoverPopup, LayerId.Mainstems);
            case LayerId.Mainstems:
                return (e) => {
                    if (!hoverOnCluster) {
                        const zoom = map.getZoom();
                        if (zoom > LARGE_MAINSTEM_VISIBLE_ZOOM) {
                            map.getCanvas().style.cursor = 'pointer';

                            const feature = e.features?.[0];
                            if (feature && feature.properties) {
                                const html = `<strong style="color:black;">${
                                    feature.properties.name_at_outlet ||
                                    'URI: ' + feature.properties.id
                                }</strong>`;
                                hoverPopup
                                    .setLngLat(e.lngLat)
                                    .setHTML(html)
                                    .addTo(map);
                            }
                        }
                    }
                };

            case SubLayerId.AssociatedDataClusters:
                return () => {
                    hoverOnCluster = true;
                    map.getCanvas().style.cursor = 'pointer';
                };
            case SubLayerId.HUC2BoundaryFill:
                return (e) => {
                    const zoom = map.getZoom();
                    if (zoom < LARGE_MAINSTEM_VISIBLE_ZOOM) {
                        map.getCanvas().style.cursor = 'pointer';
                        const feature = e.features?.[0] as
                            Feature<LineString> | undefined;
                        if (feature && feature.properties) {
                            const id = String(feature.properties.id);
                            map.setPaintProperty(
                                SubLayerId.HUC2BoundaryLabels,
                                'text-opacity',
                                ['case', ['==', ['get', 'id'], id], 1, 0]
                            );
                        }
                    }
                };
            default:
                return (e) => {
                    console.log('Hover Event Triggered: ', e);
                    console.log('The map: ', map);
                    console.log('Available Popups: ');
                    console.log('Hover: ', hoverPopup);
                    console.log('Persistent: ', persistentPopup);
                    console.log('Content Root: ', root);
                    console.log('Content Container: ', container);

                    map.getCanvas().style.cursor = 'pointer';
                };
        }
    };
};

/**
 * Custom functionality for when the `mouseleave` event fires on this layer.
 * If not defined, defaults to unsetting the cursor and removing the hoverpopup
 *
 * Parameters:
 * - id: LayerId | SubLayerId - The identifier for the layer or sublayer.
 *
 * Returns:
 * - CustomListenerFunction - A function that handles the hover exit event for the specified layer or sublayer.
 *
 * @function
 */
export const getLayerCustomHoverExitFunction = (
    id: LayerId | SubLayerId
): CustomListenerFunction => {
    return (
        map: Map,
        hoverPopup: Popup,
        persistentPopup: Popup,
        root: Root,
        container: HTMLDivElement
    ) => {
        switch (id) {
            case SubLayerId.AssociatedDataClusters:
                return () => {
                    hoverOnCluster = false;
                    map.getCanvas().style.cursor = '';
                };
            case LayerId.Mainstems:
                return () => {
                    const zoom = map.getZoom();
                    if (zoom > LARGE_MAINSTEM_VISIBLE_ZOOM) {
                        map.getCanvas().style.cursor = '';
                    }
                    hoverPopup.remove();
                };
            case SubLayerId.HUC2BoundaryFill:
                return () => {
                    map.getCanvas().style.cursor = '';
                    map.setPaintProperty(
                        SubLayerId.HUC2BoundaryLabels,
                        'text-opacity',
                        0
                    );
                };
            default:
                return (e) => {
                    console.log('Hover Exit Event Triggered: ', e);
                    console.log('The map: ', map);
                    console.log('Available Popups: ');
                    console.log('Hover: ', hoverPopup);
                    console.log('Persistent: ', persistentPopup);
                    console.log('Content Root: ', root);
                    console.log('Content Container: ', container);
                };
        }
    };
};

/**
 * Custom functionality for when the `mousemove` event fires on this layer. This event is triggered when
 * hovering over features without the cursor leaving the layer.
 *
 * Parameters:
 * - id: LayerId | SubLayerId - The identifier for the layer or sublayer.
 *
 * Returns:
 * - CustomListenerFunction - A function that handles the mouse move event for the specified layer or sublayer.
 *
 * @function
 */
export const getLayerMouseMoveFunction = (
    id: LayerId | SubLayerId
): CustomListenerFunction => {
    return (
        map: Map,
        hoverPopup: Popup,
        persistentPopup: Popup,
        root: Root,
        container: HTMLDivElement
    ) => {
        switch (id) {
            case SubLayerId.AssociatedDataClusters:
                return () => {
                    hoverOnCluster = true;
                    map.getCanvas().style.cursor = 'pointer';
                };
            case SubLayerId.HUC2BoundaryFill:
                return (e) => {
                    const zoom = map.getZoom();
                    if (zoom < LARGE_MAINSTEM_VISIBLE_ZOOM) {
                        const feature = e.features?.[0] as
                            Feature<LineString> | undefined;
                        if (feature && feature.properties) {
                            map.getCanvas().style.cursor = 'pointer';
                            const id = String(feature.properties.id);
                            map.setPaintProperty(
                                SubLayerId.HUC2BoundaryLabels,
                                'text-opacity',
                                ['case', ['==', ['get', 'id'], id], 1, 0]
                            );
                        }
                    }
                };
            default:
                return (e) => {
                    console.log('Hover Exit Event Triggered: ', e);
                    console.log('The map: ', map);
                    console.log('Available Popups: ');
                    console.log('Hover: ', hoverPopup);
                    console.log('Persistent: ', persistentPopup);
                    console.log('Content Root: ', root);
                    console.log('Content Container: ', container);
                };
        }
    };
};

/**
 * Custom functionality for when the `click` event fires on this layer.
 *
 * Parameters:
 * - id: LayerId | SubLayerId - The identifier for the layer or sublayer.
 *
 * Returns:
 * - CustomListenerFunction - A function that handles the click event for the specified layer or sublayer.
 *
 * @function
 */
export const getLayerClickFunction = (
    id: LayerId | SubLayerId
): CustomListenerFunction => {
    return (
        map: Map,
        hoverPopup: Popup,
        persistentPopup: Popup,
        root: Root,
        container: HTMLDivElement
    ) => {
        switch (id) {
            case SubLayerId.AssociatedDataClusters:
                return (e) => {
                    // if (store.getState().main.mode === MODE.RiverRunner) {
                    //     return;
                    // }

                    const features = map.queryRenderedFeatures(e.point, {
                        layers: [SubLayerId.AssociatedDataClusters],
                    });

                    const feature = features?.[0];
                    if (feature && feature.properties) {
                        const clusterId = feature.properties
                            .cluster_id as number;
                        const source = map.getSource(
                            SourceId.AssociatedData
                        ) as GeoJSONSource;
                        if (!clusterId || !source) {
                            return;
                        }

                        source?.getClusterExpansionZoom(
                            clusterId,
                            (err, zoom) => {
                                if (err) return;
                                const coordinates = (feature.geometry as Point)
                                    .coordinates as [number, number];

                                if (zoom) {
                                    map.easeTo({
                                        center: coordinates,
                                        zoom: zoom,
                                        duration: 1000,
                                    });
                                }
                            }
                        );
                    }
                };
            default:
                return (e) => {
                    console.log('Click Event Triggered: ', e);
                    console.log('The map: ', map);
                    console.log('Available Popups: ');
                    console.log('Hover: ', hoverPopup);
                    console.log('Persistent: ', persistentPopup);
                    console.log('Content Root: ', root);
                    console.log('Content Container: ', container);
                };
        }
    };
};

/**
 * Contains the definitions for main layers and sublayers in the map.
 * Each layer definition includes properties such as id, controllable, legend, config, and optional event handler functions.
 *
 * LayerDefinition Type:
 * - id: string - The identifier for the layer or sublayer.
 * - controllable: boolean - Whether the layers visibility can be toggled by the user.
 * - legend: boolean - Whether the layer should be displayed in the legend.
 * - config: LayerSpecification | null - The configuration object for the layer or sublayer.
 * - hoverFunction?: CustomListenerFunction - Optional function to handle hover events.
 * - customHoverExitFunction?: CustomListenerFunction - Optional function to handle hover exit events.
 * - clickFunction?: CustomListenerFunction - Optional function to handle click events.
 * - mouseMoveFunction?: CustomListenerFunction - Optional function to handle mouse move events.
 *
 * MainLayerDefinition Type:
 * Contains the above type values and an additional optional array
 * - subLayers?: LayerDefinition[] - Optional array of sublayer definitions.
 *
 *
 * @constant
 */
export const layerDefinitions: MainLayerDefinition[] = [
    // Use this as the master object to define layer hierarchies. Sublayers are nested layer definitions,
    // meaning they have their own click and hover listeners. The order of layers and sublayers dictates the draw
    // order on the map.
    {
        id: LayerId.Mainstems,
        controllable: true,
        legend: true,
        config: getLayerConfig(LayerId.Mainstems),
        hoverFunction: getLayerHoverFunction(LayerId.Mainstems),
        mouseMoveFunction: getLayerHoverFunction(LayerId.Mainstems),
        customHoverExitFunction: getLayerCustomHoverExitFunction(
            LayerId.Mainstems
        ),
        subLayers: [
            {
                id: SubLayerId.MainstemsGhost,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.MainstemsGhost),
                hoverFunction: getLayerHoverFunction(SubLayerId.MainstemsGhost),
                mouseMoveFunction: getLayerHoverFunction(
                    SubLayerId.MainstemsGhost
                ),
                customHoverExitFunction: getLayerCustomHoverExitFunction(
                    LayerId.Mainstems
                ),
            },
        ],
    },
    {
        id: LayerId.MajorRivers,
        controllable: true,
        legend: true,
        config: getLayerConfig(LayerId.MajorRivers),
    },
    {
        id: LayerId.MainstemsHighlight,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.MainstemsHighlight),
    },
    {
        id: LayerId.HUC2Boundaries,
        controllable: true,
        legend: false,
        config: getLayerConfig(LayerId.HUC2Boundaries),
        subLayers: [
            {
                id: SubLayerId.HUC2BoundaryFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC2BoundaryFill),
                hoverFunction: getLayerHoverFunction(
                    SubLayerId.HUC2BoundaryFill
                ),
                customHoverExitFunction: getLayerCustomHoverExitFunction(
                    SubLayerId.HUC2BoundaryFill
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.HUC2BoundaryFill
                ),
            },
            // Hack to allow layer toggles to turn the labels on/off
            {
                id: SubLayerId.HUC2BoundaryLabels,
                controllable: true,
                legend: false,
                config: null,
            },
        ],
    },
    {
        id: LayerId.SummaryPoints,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.SummaryPoints),
        subLayers: [
            {
                id: SubLayerId.SummaryPointsSiteName,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.SummaryPointsSiteName),
            },
            {
                id: SubLayerId.SummaryPointsTotal,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.SummaryPointsTotal),
            },
        ],
    },
    {
        id: LayerId.AssociatedData,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.AssociatedData),
        subLayers: [
            {
                id: SubLayerId.AssociatedDataClusters,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.AssociatedDataClusters),
                clickFunction: getLayerClickFunction(
                    SubLayerId.AssociatedDataClusters
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.AssociatedDataClusters
                ),
                hoverFunction: getLayerHoverFunction(
                    SubLayerId.AssociatedDataClusters
                ),
                customHoverExitFunction: getLayerCustomHoverExitFunction(
                    SubLayerId.AssociatedDataClusters
                ),
            },
            {
                id: SubLayerId.AssociatedDataClusterCount,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.AssociatedDataClusterCount),
            },
        ],
    },
    {
        id: LayerId.GeocoderResultLine,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.GeocoderResultLine),
    },
    {
        id: LayerId.GeocoderResultCircle,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.GeocoderResultCircle),
    },
    // Treat as a separate layer to allow draw over the datapoints
    {
        id: SubLayerId.HUC2BoundaryLabels,
        controllable: false,
        legend: false,
        config: getLayerConfig(SubLayerId.HUC2BoundaryLabels),
    },
    {
        id: LayerId.States,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.States),
    },
    {
        id: LayerId.RiverRunnerFlowlines,
        controllable: false,
        legend: false,
        config: null,
        subLayers: [
            {
                id: SubLayerId.RiverRunnerFlowlinesOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.RiverRunnerFlowlinesOutline),
            },
            {
                id: SubLayerId.RiverRunnerFlowlinesMain,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.RiverRunnerFlowlinesMain),
            },
            {
                id: SubLayerId.RiverRunnerFlowlinesHighlight,
                controllable: false,
                legend: false,
                config: getLayerConfig(
                    SubLayerId.RiverRunnerFlowlinesHighlight
                ),
            },
        ],
    },
];
