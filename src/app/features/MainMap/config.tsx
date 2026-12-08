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
import {
    CLUSTER_TRANSITION_ZOOM,
    HUC_FILTER_EXPRESSION,
    MAINSTEM_COLOR_EXPRESSION,
    MAINSTEM_DRAINAGE_PROPERTY,
    MAINSTEM_FILTER,
    MAINSTEM_GHOST_WIDTH_EXPRESSION,
    LARGE_MAINSTEM_VISIBLE_ZOOM,
    MAINSTEM_WIDTH_EXPRESSION,
    SourceId,
    LayerId,
    SubLayerId,
} from '@/app/features/MainMap/consts';
import { getDefaultGeojson } from '@/lib/state/utils';
import store from '@/lib/state/store';
import { MODE } from '@/lib/state/main/types';

export const MAP_ID = 'main';

export const BASEMAP = basemaps[BasemapId.Dark];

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
    {
        id: SourceId.Terrain,
        type: Sources.Vector,
        definition: {
            type: 'raster-dem',
            url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
            tileSize: 512,
            maxzoom: 14,
        },
    },

    {
        id: SourceId.Gages,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/gages/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-176.71498, -14.33588, 179.90979, 71.38737],
            center: [1.59741, 28.52574, 0],
        },
    },
    {
        id: SourceId.Dams,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/dams/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-176.6873, 13.3605, -65.672, 71.26667],
            center: [-121.17965, 42.31358, 0],
        },
    },

    {
        id: SourceId.HUC2,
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
            center: [0.31351, 28.50752, 0],
        },
    },

    {
        id: SourceId.HUC4,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/hu04/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-179.22947, -14.42442, 179.85648, 71.43945],
            center: [0.31351, 28.50752, 0],
        },
    },
    {
        id: SourceId.HUC6,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/hu06/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-179.22947, -14.42442, 179.85648, 71.43945],
            center: [0.31351, 28.50752, 0],
        },
    },
    {
        id: SourceId.HUC8,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/hu08/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-179.22947, -14.42442, 179.85648, 71.43945],
            center: [0.31351, 28.50752, 0],
        },
    },
    {
        id: SourceId.HUC10,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/hu10/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-179.22947, -14.42442, 179.85648, 71.43945],
            center: [0.31351, 28.50752, 0],
        },
    },
    {
        id: SourceId.HUC12,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/hu12/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-179.22966, -14.61019, 179.85667, 71.43957],
            center: [0.31351, 28.41469, 0],
        },
    },

    {
        id: SourceId.USGSNationalAquifers,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/nat_aq/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-160.23487, 17.6866, -64.71938, 49.38562],
            center: [-112.47713, 33.53611, 0],
        },
    },
    {
        id: SourceId.USGSPrincipalAquifers,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/principal_aq/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-160.23487, 17.6866, -64.71938, 49.38562],
            center: [-112.47713, 33.53611, 0],
        },
    },
    {
        id: SourceId.USGSSecondaryHydrogeologicRegions,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/sec_hydrg_reg/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-160.23487, 17.6866, -64.71938, 49.38562],
            center: [-112.47713, 33.53611, 0],
        },
    },

    {
        id: SourceId.PublicWaterSystems,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/pws/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-174.32326, 19.06403, 173.03304, 71.34019],
            center: [-0.64511, 45.20211, 0],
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
            bounds: [-179.14891, -14.5487, 179.77847, 71.36516],
            center: [0.31478, 28.40823, 0],
        },
    },
    {
        id: SourceId.Counties,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/counties/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-179.14891, -14.5487, 179.77847, 71.36516],
            center: [0.31478, 28.40823, 0],
        },
    },

    {
        id: SourceId.AIANNH,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/aiannh/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-174.23452, 18.9106, -67.03853, 71.33971],
            center: [-120.63652, 45.12515, 0],
        },
    },
    {
        id: SourceId.CoreBasedStatisticalAreas,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/cbsa/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-178.3347, 17.88328, -65.56427, 65.45352],
            center: [-121.94948, 41.6684, 0],
        },
    },
    {
        id: SourceId.UrbanAreas,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/ua10/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-170.78938, -14.37374, 145.79088, 71.30684],
            center: [-12.49925, 28.46655, 0],
        },
    },
    {
        id: SourceId.Places,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/places/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-176.69668, -14.37374, 173.42767, 71.33971],
            center: [-1.6345, 28.48299, 0],
        },
    },
    {
        id: SourceId.Level3Ecoregions,
        type: Sources.VectorTile,
        definition: {
            type: 'vector',
            tiles: [
                `https://reference.geoconnex.us/collections/ecoregions/level_3/tiles/WebMercatorQuad/{z}/{y}/{x}?f=mvt`,
            ],
            minzoom: 0,
            maxzoom: 16,
            tileSize: 512,
            // Bounds from Reference Collection Metadata
            bounds: [-124.73317, 24.54394, -66.94983, 49.38435],
            center: [-95.8415, 36.96415, 0],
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
        case SubLayerId.HUC2Labels:
            return 'Labels';
        case LayerId.AssociatedData:
            return 'Associated Data';
        case SubLayerId.AssociatedDataClusters:
            return 'Dataset Clusters';
        case LayerId.Gages:
            return 'Reference Gages';

        case LayerId.Dams:
            return 'Reference Dams';

        case LayerId.HUC2:
        case SubLayerId.HUC2Fill:
        case SubLayerId.HUC2Outline:
            return 'Two-digit Hydrologic Regions (HU02)';

        case LayerId.HUC4:
        case SubLayerId.HUC4Fill:
        case SubLayerId.HUC4Outline:
            return 'Four-digit Hydrologic Subregion (HU04)';

        case LayerId.HUC6:
        case SubLayerId.HUC6Fill:
        case SubLayerId.HUC6Outline:
            return 'Six-digit Hydrologic Basins (HU06)';

        case LayerId.HUC8:
        case SubLayerId.HUC8Fill:
        case SubLayerId.HUC8Outline:
            return 'Eight-digit Hydrologic Subbasins (HU08)';

        case LayerId.HUC10:
        case SubLayerId.HUC10Fill:
        case SubLayerId.HUC10Outline:
            return 'Ten-digit Watersheds (HU10)';

        case LayerId.HUC12:
        case SubLayerId.HUC12Fill:
        case SubLayerId.HUC12Outline:
            return 'Twelve-digit Subwatershed (HU12)';

        case LayerId.USGSNationalAquifers:
        case SubLayerId.USGSNationalAquifersFill:
        case SubLayerId.USGSNationalAquifersOutline:
            return 'USGS National Aquifers';

        case LayerId.USGSPrincipalAquifers:
        case SubLayerId.USGSPrincipalAquiferFill:
        case SubLayerId.USGSPrincipalAquiferOutline:
            return 'USGS Principal Aquifers';

        case LayerId.USGSSecondaryHydrogeologicRegions:
        case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
        case SubLayerId.USGSSecondaryHydrogeologicRegionsOutline:
            return 'USGS Secondary Hydrogeologic Regions';

        case LayerId.PublicWaterSystems:
        case SubLayerId.PublicWaterSystemsFill:
        case SubLayerId.PublicWaterSystemsOutline:
            return 'Public Water Systems';

        case LayerId.States:
        case SubLayerId.StateFill:
        case SubLayerId.StateOutline:
            return 'States';

        case LayerId.Counties:
        case SubLayerId.CountiesFill:
        case SubLayerId.CountiesOutline:
            return 'Counties';

        case LayerId.AIANNH:
        case SubLayerId.AIANNHFill:
        case SubLayerId.AIANNHOutline:
            return 'American Indian/Alaska Native Areas/Hawaiian Home Lands (AIANNH)';

        case LayerId.CoreBasedStatisticalAreas:
        case SubLayerId.CoreBasedStatisticalAreasFill:
        case SubLayerId.CoreBasedStatisticalAreasOutline:
            return 'Core-based statistical areas';

        case LayerId.UrbanAreas:
        case SubLayerId.UrbanAreasFill:
        case SubLayerId.UrbanAreasOutline:
            return 'Urban Areas';

        case LayerId.Places:
        case SubLayerId.PlacesFill:
        case SubLayerId.PlacesOutline:
            return 'Places';

        case LayerId.Level3Ecoregions:
        case SubLayerId.Level3EcoregionsFill:
        case SubLayerId.Level3EcoregionsOutline:
            return 'Level III Ecoregions';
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
        case LayerId.HUC2:
            return '#FFF';
        case SubLayerId.StateOutline:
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
        case LayerId.Gages:
            return '#f00';
        case LayerId.Dams:
            return '#f00';
        case SubLayerId.HUC2Fill:
            return '#f00';
        case SubLayerId.HUC2Outline:
            return '#f00';
        case SubLayerId.HUC4Fill:
            return '#f00';
        case SubLayerId.HUC4Outline:
            return '#f00';
        case SubLayerId.HUC6Fill:
            return '#f00';
        case SubLayerId.HUC6Outline:
            return '#f00';
        case SubLayerId.HUC8Fill:
            return '#f00';
        case SubLayerId.HUC8Outline:
            return '#f00';
        case SubLayerId.HUC10Fill:
            return '#f00';
        case SubLayerId.HUC10Outline:
            return '#f00';
        case SubLayerId.HUC12Fill:
            return '#f00';
        case SubLayerId.HUC12Outline:
            return '#f00';
        case SubLayerId.USGSNationalAquifersFill:
            return '#f00';
        case SubLayerId.USGSNationalAquifersOutline:
            return '#f00';
        case SubLayerId.USGSPrincipalAquiferFill:
            return '#f00';
        case SubLayerId.USGSPrincipalAquiferOutline:
            return '#f00';
        case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
            return '#f00';
        case SubLayerId.USGSSecondaryHydrogeologicRegionsOutline:
            return '#f00';
        case SubLayerId.CountiesFill:
            return '#f00';
        case SubLayerId.CountiesOutline:
            return '#f00';
        case SubLayerId.AIANNHFill:
            return '#f00';
        case SubLayerId.AIANNHOutline:
            return '#f00';
        case SubLayerId.CoreBasedStatisticalAreasFill:
            return '#f00';
        case SubLayerId.CoreBasedStatisticalAreasOutline:
            return '#f00';
        case SubLayerId.UrbanAreasFill:
            return '#f00';
        case SubLayerId.UrbanAreasOutline:
            return '#f00';
        case SubLayerId.PlacesFill:
            return '#f00';
        case SubLayerId.PlacesOutline:
            return '#f00';
        case SubLayerId.Level3EcoregionsFill:
            return '#f00';
        case SubLayerId.Level3EcoregionsOutline:
            return '#f00';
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
        case LayerId.HUC2:
            return {
                id: LayerId.HUC2,
                type: LayerType.Line,
                source: SourceId.HUC2,
                'source-layer': 'hu02',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(LayerId.HUC2),
                    'line-width': 3,
                },
                filter: HUC_FILTER_EXPRESSION,
            };
        case SubLayerId.HUC2Labels:
            return {
                id: SubLayerId.HUC2Labels,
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
                    'text-color': getLayerColor(LayerId.HUC2),
                    'text-opacity': 0,
                    'text-halo-blur': 1,
                    'text-halo-color': '#000000',
                    'text-halo-width': 2,
                },
            };
        case SubLayerId.HUC2Fill:
            return {
                id: SubLayerId.HUC2Fill,
                type: LayerType.Fill,
                source: SourceId.HUC2,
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
                'source-layer': 'states',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };
        case SubLayerId.StateFill:
            return {
                id: SubLayerId.StateFill,
                type: LayerType.Fill,
                source: SourceId.States,
                'source-layer': 'states',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };
        case SubLayerId.StateOutline:
            return {
                id: SubLayerId.StateOutline,
                type: LayerType.Line,
                source: SourceId.States,
                'source-layer': 'states',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.StateOutline),
                    'line-width': 1.5,
                },
            };
        case LayerId.Gages:
            return {
                id: LayerId.Gages,
                type: LayerType.Circle,
                source: SourceId.Gages,
                'source-layer': 'gages',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'circle-radius': 4,
                    'circle-color': getLayerColor(LayerId.Gages),
                    'circle-opacity': 1,
                    'circle-stroke-width': 1,
                    'circle-stroke-color': '#fff',
                },
            };

        case LayerId.Dams:
            return {
                id: LayerId.Dams,
                type: LayerType.Circle,
                source: SourceId.Dams,
                'source-layer': 'dams',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'circle-radius': 4,
                    'circle-color': getLayerColor(LayerId.Dams),
                    'circle-opacity': 1,
                    'circle-stroke-width': 1,
                    'circle-stroke-color': '#fff',
                },
            };

        case SubLayerId.HUC2Outline:
            return {
                id: SubLayerId.HUC2Outline,
                type: LayerType.Line,
                source: SourceId.HUC2,
                'source-layer': 'hu02',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.HUC2Outline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.HUC4Fill:
            return {
                id: SubLayerId.HUC4Fill,
                type: LayerType.Fill,
                source: SourceId.HUC4,
                'source-layer': 'hu04',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.HUC4Outline:
            return {
                id: SubLayerId.HUC4Outline,
                type: LayerType.Line,
                source: SourceId.HUC4,
                'source-layer': 'hu04',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.HUC4Outline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.HUC6Fill:
            return {
                id: SubLayerId.HUC6Fill,
                type: LayerType.Fill,
                source: SourceId.HUC6,
                'source-layer': 'hu06',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.HUC6Outline:
            return {
                id: SubLayerId.HUC6Outline,
                type: LayerType.Line,
                source: SourceId.HUC6,
                'source-layer': 'hu06',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.HUC6Outline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.HUC8Fill:
            return {
                id: SubLayerId.HUC8Fill,
                type: LayerType.Fill,
                source: SourceId.HUC8,
                'source-layer': 'hu08',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.HUC8Outline:
            return {
                id: SubLayerId.HUC8Outline,
                type: LayerType.Line,
                source: SourceId.HUC8,
                'source-layer': 'hu08',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.HUC8Outline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.HUC10Fill:
            return {
                id: SubLayerId.HUC10Fill,
                type: LayerType.Fill,
                source: SourceId.HUC10,
                'source-layer': 'hu10',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.HUC10Outline:
            return {
                id: SubLayerId.HUC10Outline,
                type: LayerType.Line,
                source: SourceId.HUC10,
                'source-layer': 'hu10',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.HUC10Outline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.HUC12Fill:
            return {
                id: SubLayerId.HUC12Fill,
                type: LayerType.Fill,
                source: SourceId.HUC12,
                'source-layer': 'hu12',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.HUC12Outline:
            return {
                id: SubLayerId.HUC12Outline,
                type: LayerType.Line,
                source: SourceId.HUC12,
                'source-layer': 'hu12',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.HUC12Outline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.USGSNationalAquifersFill:
            return {
                id: SubLayerId.USGSNationalAquifersFill,
                type: LayerType.Fill,
                source: SourceId.USGSNationalAquifers,
                'source-layer': 'nat_aq',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.USGSNationalAquifersOutline:
            return {
                id: SubLayerId.USGSNationalAquifersOutline,
                type: LayerType.Line,
                source: SourceId.USGSNationalAquifers,
                'source-layer': 'nat_aq',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(
                        SubLayerId.USGSNationalAquifersOutline
                    ),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.USGSPrincipalAquiferFill:
            return {
                id: SubLayerId.USGSPrincipalAquiferFill,
                type: LayerType.Fill,
                source: SourceId.USGSPrincipalAquifers,
                'source-layer': 'principal_aq',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.USGSPrincipalAquiferOutline:
            return {
                id: SubLayerId.USGSPrincipalAquiferOutline,
                type: LayerType.Line,
                source: SourceId.USGSPrincipalAquifers,
                'source-layer': 'principal_aq',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(
                        SubLayerId.USGSPrincipalAquiferOutline
                    ),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
            return {
                id: SubLayerId.USGSSecondaryHydrogeologicRegionsFill,
                type: LayerType.Fill,
                source: SourceId.USGSSecondaryHydrogeologicRegions,
                'source-layer': 'sec_hydrg_reg',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.USGSSecondaryHydrogeologicRegionsOutline:
            return {
                id: SubLayerId.USGSSecondaryHydrogeologicRegionsOutline,
                type: LayerType.Line,
                source: SourceId.USGSSecondaryHydrogeologicRegions,
                'source-layer': 'sec_hydrg_reg',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(
                        SubLayerId.USGSSecondaryHydrogeologicRegionsOutline
                    ),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.PublicWaterSystemsFill:
            return {
                id: SubLayerId.PublicWaterSystemsFill,
                type: LayerType.Fill,
                source: SourceId.PublicWaterSystems,
                'source-layer': 'pws',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.PublicWaterSystemsOutline:
            return {
                id: SubLayerId.PublicWaterSystemsOutline,
                type: LayerType.Line,
                source: SourceId.PublicWaterSystems,
                'source-layer': 'pws',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(
                        SubLayerId.PublicWaterSystemsOutline
                    ),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.CountiesFill:
            return {
                id: SubLayerId.CountiesFill,
                type: LayerType.Fill,
                source: SourceId.Counties,
                'source-layer': 'counties',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.CountiesOutline:
            return {
                id: SubLayerId.CountiesOutline,
                type: LayerType.Line,
                source: SourceId.Counties,
                'source-layer': 'counties',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.CountiesOutline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.AIANNHFill:
            return {
                id: SubLayerId.AIANNHFill,
                type: LayerType.Fill,
                source: SourceId.AIANNH,
                'source-layer': 'aiannh',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.AIANNHOutline:
            return {
                id: SubLayerId.AIANNHOutline,
                type: LayerType.Line,
                source: SourceId.AIANNH,
                'source-layer': 'aiannh',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.AIANNHOutline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.CoreBasedStatisticalAreasFill:
            return {
                id: SubLayerId.CoreBasedStatisticalAreasFill,
                type: LayerType.Fill,
                source: SourceId.CoreBasedStatisticalAreas,
                'source-layer': 'cbsa',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.CoreBasedStatisticalAreasOutline:
            return {
                id: SubLayerId.CoreBasedStatisticalAreasOutline,
                type: LayerType.Line,
                source: SourceId.CoreBasedStatisticalAreas,
                'source-layer': 'cbsa',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(
                        SubLayerId.CoreBasedStatisticalAreasOutline
                    ),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.UrbanAreasFill:
            return {
                id: SubLayerId.UrbanAreasFill,
                type: LayerType.Fill,
                source: SourceId.UrbanAreas,
                'source-layer': 'ua10',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.UrbanAreasOutline:
            return {
                id: SubLayerId.UrbanAreasOutline,
                type: LayerType.Line,
                source: SourceId.UrbanAreas,
                'source-layer': 'ua10',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.UrbanAreasOutline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.PlacesFill:
            return {
                id: SubLayerId.PlacesFill,
                type: LayerType.Fill,
                source: SourceId.Places,
                'source-layer': 'places',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.PlacesOutline:
            return {
                id: SubLayerId.PlacesOutline,
                type: LayerType.Line,
                source: SourceId.Places,
                'source-layer': 'places',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(SubLayerId.PlacesOutline),
                    'line-width': 1.5,
                },
            };

        case SubLayerId.Level3EcoregionsFill:
            return {
                id: SubLayerId.Level3EcoregionsFill,
                type: LayerType.Fill,
                source: SourceId.Level3Ecoregions,
                'source-layer': 'eus_eco_l3',
                layout: {
                    visibility: 'none',
                },
                paint: {
                    'fill-opacity': 0,
                },
            };

        case SubLayerId.Level3EcoregionsOutline:
            return {
                id: SubLayerId.Level3EcoregionsOutline,
                type: LayerType.Line,
                source: SourceId.Level3Ecoregions,
                'source-layer': 'eus_eco_l3',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                    visibility: 'none',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(
                        SubLayerId.Level3EcoregionsOutline
                    ),
                    'line-width': 1.5,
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
                return (e) => {
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }
                    getLineTracingEvent(e, map, hoverPopup, LayerId.Mainstems);
                };
            case LayerId.Mainstems:
                return (e) => {
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }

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
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }

                    hoverOnCluster = true;
                    map.getCanvas().style.cursor = 'pointer';
                };
            case SubLayerId.HUC2Fill:
                return (e) => {
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }

                    const zoom = map.getZoom();
                    if (zoom < LARGE_MAINSTEM_VISIBLE_ZOOM) {
                        map.getCanvas().style.cursor = 'pointer';
                        const feature = e.features?.[0] as
                            Feature<LineString> | undefined;
                        if (feature && feature.properties) {
                            const id = String(feature.properties.id);
                            map.setPaintProperty(
                                SubLayerId.HUC2Labels,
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
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }

                    hoverOnCluster = false;
                    map.getCanvas().style.cursor = '';
                };
            case LayerId.Mainstems:
                return () => {
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }

                    const zoom = map.getZoom();
                    if (zoom > LARGE_MAINSTEM_VISIBLE_ZOOM) {
                        map.getCanvas().style.cursor = '';
                    }
                    hoverPopup.remove();
                };
            case SubLayerId.HUC2Fill:
                return () => {
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }

                    map.getCanvas().style.cursor = '';
                    map.setPaintProperty(
                        SubLayerId.HUC2Labels,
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
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }

                    hoverOnCluster = true;
                    map.getCanvas().style.cursor = 'pointer';
                };
            case SubLayerId.HUC2Fill:
                return (e) => {
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }

                    const zoom = map.getZoom();
                    if (zoom < LARGE_MAINSTEM_VISIBLE_ZOOM) {
                        const feature = e.features?.[0] as
                            Feature<LineString> | undefined;
                        if (feature && feature.properties) {
                            map.getCanvas().style.cursor = 'pointer';
                            const id = String(feature.properties.id);
                            map.setPaintProperty(
                                SubLayerId.HUC2Labels,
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
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        return;
                    }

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
        id: LayerId.HUC2,
        controllable: true,
        legend: false,
        config: getLayerConfig(LayerId.HUC2),
        subLayers: [
            {
                id: SubLayerId.HUC2Fill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC2Fill),
                hoverFunction: getLayerHoverFunction(SubLayerId.HUC2Fill),
                customHoverExitFunction: getLayerCustomHoverExitFunction(
                    SubLayerId.HUC2Fill
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.HUC2Fill
                ),
            },
            // Hack to allow layer toggles to turn the labels on/off
            {
                id: SubLayerId.HUC2Labels,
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
        id: SubLayerId.HUC2Labels,
        controllable: false,
        legend: false,
        config: getLayerConfig(SubLayerId.HUC2Labels),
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
    {
        id: LayerId.Gages,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.Gages),
    },
    {
        id: LayerId.Dams,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.Dams),
    },

    // {
    //     id: LayerId.HUC2,
    //     controllable: false,
    //     legend: false,
    //     config: getLayerConfig(LayerId.HUC2),
    //     subLayers: [
    //         {
    //             id: SubLayerId.HUC2Fill,
    //             controllable: false,
    //             legend: false,
    //             config: getLayerConfig(SubLayerId.HUC2Fill),
    //         },
    //         {
    //             id: SubLayerId.HUC2Outline,
    //             controllable: false,
    //             legend: false,
    //             config: getLayerConfig(SubLayerId.HUC2Outline),
    //         },
    //     ],
    // },
    {
        id: LayerId.HUC4,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.HUC4),
        subLayers: [
            {
                id: SubLayerId.HUC4Fill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC4Fill),
            },
            {
                id: SubLayerId.HUC4Outline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC4Outline),
            },
        ],
    },
    {
        id: LayerId.HUC6,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.HUC6),
        subLayers: [
            {
                id: SubLayerId.HUC6Fill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC6Fill),
            },
            {
                id: SubLayerId.HUC6Outline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC6Outline),
            },
        ],
    },
    {
        id: LayerId.HUC8,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.HUC8),
        subLayers: [
            {
                id: SubLayerId.HUC8Fill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC8Fill),
            },
            {
                id: SubLayerId.HUC8Outline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC8Outline),
            },
        ],
    },
    {
        id: LayerId.HUC10,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.HUC10),
        subLayers: [
            {
                id: SubLayerId.HUC10Fill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC10Fill),
            },
            {
                id: SubLayerId.HUC10Outline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC10Outline),
            },
        ],
    },
    {
        id: LayerId.HUC12,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.HUC12),
        subLayers: [
            {
                id: SubLayerId.HUC12Fill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC12Fill),
            },
            {
                id: SubLayerId.HUC12Outline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC12Outline),
            },
        ],
    },
    {
        id: LayerId.USGSNationalAquifers,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.USGSNationalAquifers),
        subLayers: [
            // {
            //     id: SubLayerId.USGSNationalAquifersFill,
            //     controllable: false,
            //     legend: false,
            //     config: getLayerConfig(SubLayerId.USGSNationalAquifersFill),
            // },
            {
                id: SubLayerId.USGSNationalAquifersOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.USGSNationalAquifersOutline),
            },
        ],
    },
    {
        id: LayerId.USGSPrincipalAquifers,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.USGSPrincipalAquifers),
        subLayers: [
            {
                id: SubLayerId.USGSPrincipalAquiferFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.USGSPrincipalAquiferFill),
            },
            {
                id: SubLayerId.USGSPrincipalAquiferOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.USGSPrincipalAquiferOutline),
            },
        ],
    },
    {
        id: LayerId.USGSSecondaryHydrogeologicRegions,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.USGSSecondaryHydrogeologicRegions),
        subLayers: [
            {
                id: SubLayerId.USGSSecondaryHydrogeologicRegionsFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(
                    SubLayerId.USGSSecondaryHydrogeologicRegionsFill
                ),
            },
            {
                id: SubLayerId.USGSSecondaryHydrogeologicRegionsOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(
                    SubLayerId.USGSSecondaryHydrogeologicRegionsOutline
                ),
            },
        ],
    },
    {
        id: LayerId.PublicWaterSystems,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.PublicWaterSystems),
        subLayers: [
            {
                id: SubLayerId.PublicWaterSystemsFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.PublicWaterSystemsFill),
            },
            {
                id: SubLayerId.PublicWaterSystemsOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.PublicWaterSystemsOutline),
            },
        ],
    },
    {
        id: LayerId.States,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.States),
        subLayers: [
            {
                id: SubLayerId.StateFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.StateFill),
            },
            {
                id: SubLayerId.StateOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.StateOutline),
            },
        ],
    },
    {
        id: LayerId.Counties,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.Counties),
        subLayers: [
            {
                id: SubLayerId.CountiesFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.CountiesFill),
            },
            {
                id: SubLayerId.CountiesOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.CountiesOutline),
            },
        ],
    },
    {
        id: LayerId.AIANNH,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.AIANNH),
        subLayers: [
            {
                id: SubLayerId.AIANNHFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.AIANNHFill),
            },
            {
                id: SubLayerId.AIANNHOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.AIANNHOutline),
            },
        ],
    },
    {
        id: LayerId.CoreBasedStatisticalAreas,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.CoreBasedStatisticalAreas),
        subLayers: [
            {
                id: SubLayerId.CoreBasedStatisticalAreasFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(
                    SubLayerId.CoreBasedStatisticalAreasFill
                ),
            },
            {
                id: SubLayerId.CoreBasedStatisticalAreasOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(
                    SubLayerId.CoreBasedStatisticalAreasOutline
                ),
            },
        ],
    },
    {
        id: LayerId.UrbanAreas,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.UrbanAreas),
        subLayers: [
            {
                id: SubLayerId.UrbanAreasFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.UrbanAreasFill),
            },
            {
                id: SubLayerId.UrbanAreasOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.UrbanAreasOutline),
            },
        ],
    },
    {
        id: LayerId.Places,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.Places),
        subLayers: [
            {
                id: SubLayerId.PlacesFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.PlacesFill),
            },
            {
                id: SubLayerId.PlacesOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.PlacesOutline),
            },
        ],
    },
    {
        id: LayerId.Level3Ecoregions,
        controllable: false,
        legend: false,
        config: getLayerConfig(LayerId.Level3Ecoregions),
        subLayers: [
            {
                id: SubLayerId.Level3EcoregionsFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.Level3EcoregionsFill),
            },
            {
                id: SubLayerId.Level3EcoregionsOutline,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.Level3EcoregionsOutline),
            },
        ],
    },
];

export const getLayerDefinition = (
    layerId: LayerId
): MainLayerDefinition | undefined => {
    return layerDefinitions.find(({ id }) => id === String(layerId));
};

export const getLayerDefinitionBySource = (
    source: string
): MainLayerDefinition | undefined => {
    return layerDefinitions.find(
        (def) =>
            def.config?.source === source ||
            (def?.subLayers &&
                def.subLayers.some((sl) => sl.config?.source === source))
    );
};
