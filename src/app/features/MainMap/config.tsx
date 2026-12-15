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
    CircleLayerSpecification,
    DataDrivenPropertyValueSpecification,
    FillLayerSpecification,
    GeoJSONSource,
    LayerSpecification,
    LineLayerSpecification,
    Map,
    MapMouseEvent,
    MapTouchEvent,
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
import {
    setReferenceFeature,
    setReferenceLayerId,
} from '@/lib/state/river-runner/slice';
import { getLayerId } from '@/services/river-runner/utils/getReferenceFeatureGroups';
import { feature } from '@turf/turf';
import { riverRunnerService } from '@/services/init/init';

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
        id: SourceId.HUC2Expl,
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

export const getShortName = (layerId: LayerId | SubLayerId) => {
    switch (layerId) {
        case LayerId.HUC2:
        case SubLayerId.HUC2Fill:
        case SubLayerId.HUC2Outline:
            return 'HU02';

        case LayerId.HUC4:
        case SubLayerId.HUC4Fill:
        case SubLayerId.HUC4Outline:
            return 'HU04';

        case LayerId.HUC6:
        case SubLayerId.HUC6Fill:
        case SubLayerId.HUC6Outline:
            return 'HU06';

        case LayerId.HUC8:
        case SubLayerId.HUC8Fill:
        case SubLayerId.HUC8Outline:
            return 'HU08';

        case LayerId.HUC10:
        case SubLayerId.HUC10Fill:
        case SubLayerId.HUC10Outline:
            return 'HU10';

        case LayerId.HUC12:
        case SubLayerId.HUC12Fill:
        case SubLayerId.HUC12Outline:
            return 'HU12';

        case LayerId.USGSNationalAquifers:
        case SubLayerId.USGSNationalAquifersFill:
        case SubLayerId.USGSNationalAquifersOutline:
            return 'National Aquifers';

        case LayerId.USGSPrincipalAquifers:
        case SubLayerId.USGSPrincipalAquiferFill:
        case SubLayerId.USGSPrincipalAquiferOutline:
            return 'Principal Aquifers';

        case LayerId.USGSSecondaryHydrogeologicRegions:
        case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
        case SubLayerId.USGSSecondaryHydrogeologicRegionsOutline:
            return 'Secondary Hydrogeologic Regions';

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
            return 'AIANNH';
        default:
            return getLayerName(layerId);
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
        case LayerId.HUC2Expl:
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
            return '#a6cee3';
        case LayerId.Dams:
            return '#b2df8a';
        case SubLayerId.HUC2Fill:
        case SubLayerId.HUC2Outline:
            return '#1f78b4';
        case SubLayerId.HUC4Fill:
        case SubLayerId.HUC4Outline:
            return '#33a02c';
        case SubLayerId.HUC6Fill:
        case SubLayerId.HUC6Outline:
            return '#fb9a99';
        case SubLayerId.HUC8Fill:
        case SubLayerId.HUC8Outline:
            return '#fdbf6f';
        case SubLayerId.HUC10Fill:
        case SubLayerId.HUC10Outline:
            return '#cab2d6';
        case SubLayerId.HUC12Fill:
        case SubLayerId.HUC12Outline:
            return '#ffff99';
        case SubLayerId.USGSNationalAquifersFill:
        case SubLayerId.USGSNationalAquifersOutline:
            return '#e31a1c';
        case SubLayerId.USGSPrincipalAquiferFill:
        case SubLayerId.USGSPrincipalAquiferOutline:
            return '#ff7f00';
        case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
        case SubLayerId.USGSSecondaryHydrogeologicRegionsOutline:
            return '#b15928';
        case SubLayerId.CountiesFill:
        case SubLayerId.CountiesOutline:
            return '#ADEEC5';
        case SubLayerId.AIANNHFill:
        case SubLayerId.AIANNHOutline:
            return '#D62A81';
        case SubLayerId.CoreBasedStatisticalAreasFill:
        case SubLayerId.CoreBasedStatisticalAreasOutline:
            return '#0878AE';
        case SubLayerId.UrbanAreasFill:
        case SubLayerId.UrbanAreasOutline:
            return '#972606';
        case SubLayerId.PlacesFill:
        case SubLayerId.PlacesOutline:
            return '#83AD63';
        case SubLayerId.Level3EcoregionsFill:
        case SubLayerId.Level3EcoregionsOutline:
            return '#A1BD00';
        default:
            return '#FFF';
    }
};

export const getReferencePointLayerConfig = (
    id: LayerId | SubLayerId,
    source: SourceId,
    sourceLayer: string
): CircleLayerSpecification => {
    return {
        id,
        type: LayerType.Circle,
        source,
        'source-layer': sourceLayer,
        layout: {
            visibility: 'none',
        },
        paint: {
            'circle-radius': 16,
            'circle-color': getLayerColor(id),
            'circle-opacity': 1,
            'circle-stroke-width': 4,
            'circle-stroke-color': '#000',
        },
    };
};
export const getReferenceFillLayerConfig = (
    id: LayerId | SubLayerId,
    source: SourceId,
    sourceLayer: string
): FillLayerSpecification => {
    return {
        id,
        type: LayerType.Fill,
        source,
        'source-layer': sourceLayer,
        layout: {
            visibility: 'none',
        },
        paint: {
            'fill-opacity': 0,
        },
    };
};
export const getReferenceOutlineLayerConfig = (
    id: LayerId | SubLayerId,
    source: SourceId,
    sourceLayer: string
): LineLayerSpecification => {
    return {
        id,
        type: LayerType.Line,
        source,
        'source-layer': sourceLayer,
        layout: {
            'line-cap': 'round',
            'line-join': 'round',
            visibility: 'none',
            'line-z-offset': 15,
            // https://docs.mapbox.com/style-spec/reference/layers/#layout-line-line-elevation-reference
            'line-elevation-reference': 'hd-road-markup',
        },
        paint: {
            'line-opacity': 1,
            'line-color': getLayerColor(id),
            'line-width': 6,
            'line-blur': 2,
        },
    };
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
        case LayerId.HUC2Expl:
            return {
                id: LayerId.HUC2Expl,
                type: LayerType.Line,
                source: SourceId.HUC2Expl,
                'source-layer': 'hu02',
                layout: {
                    'line-cap': 'round',
                    'line-join': 'round',
                },
                paint: {
                    'line-opacity': 1,
                    'line-color': getLayerColor(LayerId.HUC2Expl),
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
                    'text-color': getLayerColor(LayerId.HUC2Expl),
                    'text-opacity': 0,
                    'text-halo-blur': 1,
                    'text-halo-color': '#000000',
                    'text-halo-width': 2,
                },
            };
        case SubLayerId.HUC2ExplFill:
            return {
                id: SubLayerId.HUC2ExplFill,
                type: LayerType.Fill,
                source: SourceId.HUC2Expl,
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
            return getReferenceFillLayerConfig(
                LayerId.States,
                SourceId.States,
                'states'
            );

        case SubLayerId.StateFill:
            return getReferenceFillLayerConfig(
                SubLayerId.StateFill,
                SourceId.States,
                'states'
            );

        case SubLayerId.StateOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.StateOutline,
                SourceId.States,
                'states'
            );

        case LayerId.Gages:
            return getReferencePointLayerConfig(
                LayerId.Gages,
                SourceId.Gages,
                'gages'
            );

        case LayerId.Dams:
            return getReferencePointLayerConfig(
                LayerId.Dams,
                SourceId.Dams,
                'dams'
            );

        case SubLayerId.HUC2Fill:
            return getReferenceFillLayerConfig(
                SubLayerId.HUC2Fill,
                SourceId.HUC2,
                'hu02'
            );

        case SubLayerId.HUC2Outline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.HUC2Outline,
                SourceId.HUC2,
                'hu02'
            );

        case SubLayerId.HUC4Fill:
            return getReferenceFillLayerConfig(
                SubLayerId.HUC4Fill,
                SourceId.HUC4,
                'hu04'
            );

        case SubLayerId.HUC4Outline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.HUC4Outline,
                SourceId.HUC4,
                'hu04'
            );

        case SubLayerId.HUC6Fill:
            return getReferenceFillLayerConfig(
                SubLayerId.HUC6Fill,
                SourceId.HUC6,
                'hu06'
            );

        case SubLayerId.HUC6Outline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.HUC6Outline,
                SourceId.HUC6,
                'hu06'
            );

        case SubLayerId.HUC8Fill:
            return getReferenceFillLayerConfig(
                SubLayerId.HUC8Fill,
                SourceId.HUC8,
                'hu08'
            );

        case SubLayerId.HUC8Outline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.HUC8Outline,
                SourceId.HUC8,
                'hu08'
            );

        case SubLayerId.HUC10Fill:
            return getReferenceFillLayerConfig(
                SubLayerId.HUC10Fill,
                SourceId.HUC10,
                'hu10'
            );

        case SubLayerId.HUC10Outline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.HUC10Outline,
                SourceId.HUC10,
                'hu10'
            );

        case SubLayerId.HUC12Fill:
            return getReferenceFillLayerConfig(
                SubLayerId.HUC12Fill,
                SourceId.HUC12,
                'hu12'
            );

        case SubLayerId.HUC12Outline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.HUC12Outline,
                SourceId.HUC12,
                'hu12'
            );

        case SubLayerId.USGSNationalAquifersFill:
            return getReferenceFillLayerConfig(
                SubLayerId.USGSNationalAquifersFill,
                SourceId.USGSNationalAquifers,
                'nat_aq'
            );

        case SubLayerId.USGSNationalAquifersOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.USGSNationalAquifersOutline,
                SourceId.USGSNationalAquifers,
                'nat_aq'
            );

        case SubLayerId.USGSPrincipalAquiferFill:
            return getReferenceFillLayerConfig(
                SubLayerId.USGSPrincipalAquiferFill,
                SourceId.USGSPrincipalAquifers,
                'principal_aq'
            );

        case SubLayerId.USGSPrincipalAquiferOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.USGSPrincipalAquiferOutline,
                SourceId.USGSPrincipalAquifers,
                'principal_aq'
            );

        case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
            return getReferenceFillLayerConfig(
                SubLayerId.USGSSecondaryHydrogeologicRegionsFill,
                SourceId.USGSSecondaryHydrogeologicRegions,
                'sec_hydrg_reg'
            );

        case SubLayerId.USGSSecondaryHydrogeologicRegionsOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.USGSSecondaryHydrogeologicRegionsOutline,
                SourceId.USGSSecondaryHydrogeologicRegions,
                'sec_hydrg_reg'
            );

        case SubLayerId.PublicWaterSystemsFill:
            return getReferenceFillLayerConfig(
                SubLayerId.PublicWaterSystemsFill,
                SourceId.PublicWaterSystems,
                'pws'
            );

        case SubLayerId.PublicWaterSystemsOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.PublicWaterSystemsOutline,
                SourceId.PublicWaterSystems,
                'pws'
            );

        case SubLayerId.CountiesFill:
            return getReferenceFillLayerConfig(
                SubLayerId.CountiesFill,
                SourceId.Counties,
                'counties'
            );

        case SubLayerId.CountiesOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.CountiesOutline,
                SourceId.Counties,
                'counties'
            );

        case SubLayerId.AIANNHFill:
            return getReferenceFillLayerConfig(
                SubLayerId.AIANNHFill,
                SourceId.AIANNH,
                'aiannh'
            );

        case SubLayerId.AIANNHOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.AIANNHOutline,
                SourceId.AIANNH,
                'aiannh'
            );

        case SubLayerId.CoreBasedStatisticalAreasFill:
            return getReferenceFillLayerConfig(
                SubLayerId.CoreBasedStatisticalAreasFill,
                SourceId.CoreBasedStatisticalAreas,
                'cbsa'
            );

        case SubLayerId.CoreBasedStatisticalAreasOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.CoreBasedStatisticalAreasOutline,
                SourceId.CoreBasedStatisticalAreas,
                'cbsa'
            );

        case SubLayerId.UrbanAreasFill:
            return getReferenceFillLayerConfig(
                SubLayerId.UrbanAreasFill,
                SourceId.UrbanAreas,
                'ua10'
            );

        case SubLayerId.UrbanAreasOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.UrbanAreasOutline,
                SourceId.UrbanAreas,
                'ua10'
            );

        case SubLayerId.PlacesFill:
            return getReferenceFillLayerConfig(
                SubLayerId.PlacesFill,
                SourceId.Places,
                'places'
            );

        case SubLayerId.PlacesOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.PlacesOutline,
                SourceId.Places,
                'places'
            );

        case SubLayerId.Level3EcoregionsFill:
            return getReferenceFillLayerConfig(
                SubLayerId.Level3EcoregionsFill,
                SourceId.Level3Ecoregions,
                'eus_eco_l3'
            );

        case SubLayerId.Level3EcoregionsOutline:
            return getReferenceOutlineLayerConfig(
                SubLayerId.Level3EcoregionsOutline,
                SourceId.Level3Ecoregions,
                'eus_eco_l3'
            );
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
            case SubLayerId.HUC2ExplFill:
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
            case SubLayerId.StateFill:
            case LayerId.Gages:
            case LayerId.Dams:
            case SubLayerId.HUC2Fill:
            case SubLayerId.HUC4Fill:
            case SubLayerId.HUC6Fill:
            case SubLayerId.HUC8Fill:
            case SubLayerId.HUC10Fill:
            case SubLayerId.HUC12Fill:
            case SubLayerId.USGSNationalAquifersFill:
            case SubLayerId.USGSPrincipalAquiferFill:
            case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
            case SubLayerId.PublicWaterSystemsFill:
            case SubLayerId.CountiesFill:
            case SubLayerId.AIANNHFill:
            case SubLayerId.CoreBasedStatisticalAreasFill:
            case SubLayerId.UrbanAreasFill:
            case SubLayerId.PlacesFill:
            case SubLayerId.Level3EcoregionsFill:
                return () => {
                    map.getCanvas().style.cursor = 'pointer';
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
            case SubLayerId.HUC2ExplFill:
                return () => {
                    if (store.getState().main.mode === MODE.RiverRunner) {
                        map.getCanvas().style.cursor = 'pointer';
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
            case SubLayerId.HUC2ExplFill:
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

            case SubLayerId.StateFill:
            case LayerId.Gages:
            case LayerId.Dams:
            case SubLayerId.HUC2Fill:
            case SubLayerId.HUC4Fill:
            case SubLayerId.HUC6Fill:
            case SubLayerId.HUC8Fill:
            case SubLayerId.HUC10Fill:
            case SubLayerId.HUC12Fill:
            case SubLayerId.USGSNationalAquifersFill:
            case SubLayerId.USGSPrincipalAquiferFill:
            case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
            case SubLayerId.PublicWaterSystemsFill:
            case SubLayerId.CountiesFill:
            case SubLayerId.AIANNHFill:
            case SubLayerId.CoreBasedStatisticalAreasFill:
            case SubLayerId.UrbanAreasFill:
            case SubLayerId.PlacesFill:
            case SubLayerId.Level3EcoregionsFill:
                return () => {
                    map.getCanvas().style.cursor = 'pointer';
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

const getReferenceLayerClickEvent = (
    map: Map,
    e: MapMouseEvent | MapTouchEvent,
    layerId: LayerId | SubLayerId
) => {
    if (store.getState().main.mode !== MODE.RiverRunner) {
        return;
    }

    const features = map.queryRenderedFeatures(e.point, { layers: [layerId] });

    if (features.length > 0) {
        const f = features[0];

        const referenceLayerId = store.getState().riverRunner.referenceLayerId;

        store.dispatch(setReferenceFeature(feature(f.geometry, f.properties)));

        const layerId = getLayerId(f.layer);
        if (String(referenceLayerId) !== layerId) {
            store.dispatch(setReferenceLayerId(layerId as SubLayerId));
        }

        riverRunnerService.showPopup();
    }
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

            case SubLayerId.StateFill:
            case LayerId.Gages:
            case LayerId.Dams:
            case SubLayerId.HUC2Fill:
            case SubLayerId.HUC4Fill:
            case SubLayerId.HUC6Fill:
            case SubLayerId.HUC8Fill:
            case SubLayerId.HUC10Fill:
            case SubLayerId.HUC12Fill:
            case SubLayerId.USGSNationalAquifersFill:
            case SubLayerId.USGSPrincipalAquiferFill:
            case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
            case SubLayerId.PublicWaterSystemsFill:
            case SubLayerId.CountiesFill:
            case SubLayerId.AIANNHFill:
            case SubLayerId.CoreBasedStatisticalAreasFill:
            case SubLayerId.UrbanAreasFill:
            case SubLayerId.PlacesFill:
            case SubLayerId.Level3EcoregionsFill:
                return (e) => getReferenceLayerClickEvent(map, e, id);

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
        id: LayerId.HUC2Expl,
        controllable: true,
        legend: false,
        config: getLayerConfig(LayerId.HUC2Expl),
        subLayers: [
            {
                id: SubLayerId.HUC2ExplFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC2ExplFill),
                hoverFunction: getLayerHoverFunction(SubLayerId.HUC2ExplFill),
                customHoverExitFunction: getLayerCustomHoverExitFunction(
                    SubLayerId.HUC2ExplFill
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.HUC2ExplFill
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
        id: LayerId.HUC2,
        controllable: false,
        legend: true,
        config: getLayerConfig(LayerId.HUC2),
        subLayers: [
            {
                id: SubLayerId.HUC2Fill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.HUC2Fill),
                clickFunction: getLayerClickFunction(SubLayerId.HUC2Fill),
                hoverFunction: getLayerHoverFunction(SubLayerId.HUC2Fill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.HUC2Fill
                ),
            },
            {
                id: SubLayerId.HUC2Outline,
                controllable: false,
                legend: true,
                config: getLayerConfig(SubLayerId.HUC2Outline),
            },
        ],
    },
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
                clickFunction: getLayerClickFunction(SubLayerId.HUC4Fill),
                hoverFunction: getLayerHoverFunction(SubLayerId.HUC4Fill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.HUC4Fill
                ),
            },
            {
                id: SubLayerId.HUC4Outline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(SubLayerId.HUC6Fill),
                hoverFunction: getLayerHoverFunction(SubLayerId.HUC6Fill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.HUC6Fill
                ),
            },
            {
                id: SubLayerId.HUC6Outline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(SubLayerId.HUC8Fill),
                hoverFunction: getLayerHoverFunction(SubLayerId.HUC8Fill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.HUC8Fill
                ),
            },
            {
                id: SubLayerId.HUC8Outline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(SubLayerId.HUC10Fill),
                hoverFunction: getLayerHoverFunction(SubLayerId.HUC10Fill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.HUC10Fill
                ),
            },
            {
                id: SubLayerId.HUC10Outline,
                controllable: false,
                legend: true,
                config: getLayerConfig(SubLayerId.HUC10Outline),
                clickFunction: getLayerClickFunction(SubLayerId.HUC10Outline),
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
                clickFunction: getLayerClickFunction(SubLayerId.HUC12Fill),
                hoverFunction: getLayerHoverFunction(SubLayerId.HUC12Fill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.HUC12Fill
                ),
            },
            {
                id: SubLayerId.HUC12Outline,
                controllable: false,
                legend: true,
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
            {
                id: SubLayerId.USGSNationalAquifersFill,
                controllable: false,
                legend: false,
                config: getLayerConfig(SubLayerId.USGSNationalAquifersFill),
                clickFunction: getLayerClickFunction(
                    SubLayerId.USGSNationalAquifersFill
                ),
                hoverFunction: getLayerHoverFunction(
                    SubLayerId.USGSNationalAquifersFill
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.USGSNationalAquifersFill
                ),
            },
            {
                id: SubLayerId.USGSNationalAquifersOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(
                    SubLayerId.USGSPrincipalAquiferFill
                ),
                hoverFunction: getLayerHoverFunction(
                    SubLayerId.USGSPrincipalAquiferFill
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.USGSPrincipalAquiferFill
                ),
            },
            {
                id: SubLayerId.USGSPrincipalAquiferOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(
                    SubLayerId.USGSSecondaryHydrogeologicRegionsFill
                ),
                hoverFunction: getLayerHoverFunction(
                    SubLayerId.USGSSecondaryHydrogeologicRegionsFill
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.USGSSecondaryHydrogeologicRegionsFill
                ),
            },
            {
                id: SubLayerId.USGSSecondaryHydrogeologicRegionsOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(
                    SubLayerId.PublicWaterSystemsFill
                ),
                hoverFunction: getLayerHoverFunction(
                    SubLayerId.PublicWaterSystemsFill
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.PublicWaterSystemsFill
                ),
            },
            {
                id: SubLayerId.PublicWaterSystemsOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(SubLayerId.StateFill),
                hoverFunction: getLayerHoverFunction(SubLayerId.StateFill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.StateFill
                ),
            },
            {
                id: SubLayerId.StateOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(SubLayerId.CountiesFill),
                hoverFunction: getLayerHoverFunction(SubLayerId.CountiesFill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.CountiesFill
                ),
            },
            {
                id: SubLayerId.CountiesOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(SubLayerId.AIANNHFill),
                hoverFunction: getLayerHoverFunction(SubLayerId.AIANNHFill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.AIANNHFill
                ),
            },
            {
                id: SubLayerId.AIANNHOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(
                    SubLayerId.CoreBasedStatisticalAreasFill
                ),
                hoverFunction: getLayerHoverFunction(
                    SubLayerId.CoreBasedStatisticalAreasFill
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.CoreBasedStatisticalAreasFill
                ),
            },
            {
                id: SubLayerId.CoreBasedStatisticalAreasOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(SubLayerId.UrbanAreasFill),
                hoverFunction: getLayerHoverFunction(SubLayerId.UrbanAreasFill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.UrbanAreasFill
                ),
            },
            {
                id: SubLayerId.UrbanAreasOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(SubLayerId.PlacesFill),
                hoverFunction: getLayerHoverFunction(SubLayerId.PlacesFill),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.PlacesFill
                ),
            },
            {
                id: SubLayerId.PlacesOutline,
                controllable: false,
                legend: true,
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
                clickFunction: getLayerClickFunction(
                    SubLayerId.Level3EcoregionsFill
                ),
                hoverFunction: getLayerHoverFunction(
                    SubLayerId.Level3EcoregionsFill
                ),
                mouseMoveFunction: getLayerMouseMoveFunction(
                    SubLayerId.Level3EcoregionsFill
                ),
            },
            {
                id: SubLayerId.Level3EcoregionsOutline,
                controllable: false,
                legend: true,
                config: getLayerConfig(SubLayerId.Level3EcoregionsOutline),
            },
        ],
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
        legend: true,
        config: getLayerConfig(LayerId.Gages),
        clickFunction: getLayerClickFunction(LayerId.Gages),
        hoverFunction: getLayerHoverFunction(LayerId.Gages),
        mouseMoveFunction: getLayerMouseMoveFunction(LayerId.Gages),
    },
    {
        id: LayerId.Dams,
        controllable: false,
        legend: true,
        config: getLayerConfig(LayerId.Dams),
        clickFunction: getLayerClickFunction(LayerId.Dams),
        hoverFunction: getLayerHoverFunction(LayerId.Dams),
        mouseMoveFunction: getLayerMouseMoveFunction(LayerId.Dams),
    },
];

export const getLayerDefinition = (
    layerId: LayerId | SubLayerId
): MainLayerDefinition | undefined => {
    return layerDefinitions.find(
        ({ id, subLayers = [] }) =>
            id === String(layerId) ||
            subLayers.find(
                ({ id: sublayerId }) => sublayerId === String(layerId)
            )
    );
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
