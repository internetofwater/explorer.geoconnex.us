import {
    ExpressionSpecification,
    FilterSpecification,
    LngLatBoundsLike,
} from 'mapbox-gl';
export const LOCATION_IDENTIFIER = 'data-identifier';

// HUC Ids for boundaries outside continental US
export const FILTERED_HUC_02 = ['19', '20', '21', '22'];
export const HUC_FILTER_EXPRESSION: ExpressionSpecification = [
    'match',
    ['get', 'id'],
    FILTERED_HUC_02,
    false,
    true,
];

export type TMainstemSize = 'small' | 'medium' | 'large';

const BASE_PADDING = 20;

export const getPadding = (size: TMainstemSize): number => {
    switch (size) {
        case 'large':
            return BASE_PADDING * 1.5;
        case 'medium':
            return BASE_PADDING * 1.2;
        default:
        case 'small':
            return BASE_PADDING;
    }
};

export const getColor = (size: TMainstemSize): string => {
    switch (size) {
        case 'large':
            return '#08589e';
        case 'medium':
            return '#7bccc4';
        default:
        case 'small':
            return '#e0f3db';
    }
};

export const getMainstemSize = (drainage: number): TMainstemSize => {
    if (drainage > MAINSTEM_DRAINAGE_MEDIUM) {
        return 'large';
    }

    if (drainage > MAINSTEM_DRAINAGE_SMALL) {
        return 'medium';
    }

    return 'small';
};

/**
 * Zoom level to transition from clusters to summary points
 *
 * @constant
 */
export const CLUSTER_TRANSITION_ZOOM = 17;

/****************************************************
 * General Mainstem Utility Properties
 ****************************************************/
export const MAINSTEM_DRAINAGE_PROPERTY = 'outlet_drainagearea_sqkm';

/**
 * Zoom level to render large mainstems
 *
 * @constant
 */
export const LARGE_MAINSTEM_VISIBLE_ZOOM = 5;
/**
 * Zoom level to render medium mainstems.
 *
 * @constant
 */
export const MEDIUM_MAINSTEM_VISIBLE_ZOOM = LARGE_MAINSTEM_VISIBLE_ZOOM + 2;
/**
 * Zoom level to render small mainstems.
 *
 * @constant
 */
export const SMALL_MAINSTEM_VISIBLE_ZOOM = LARGE_MAINSTEM_VISIBLE_ZOOM + 4;
/**
 * Zoom level for when mainstems should become more opaque.
 *
 * @constant
 */
export const MAINSTEM_OPACITY_ZOOM = 6;

// Widths of Mainstem line categories
export const MAINSTEM_SMALL_LINE_WIDTH = 3;
export const MAINSTEM_MEDIUM_LINE_WIDTH = 4;
export const MAINSTEM_LARGE_LINE_WIDTH = 6;

/**
 * Define outlet_drainagearea_sqkm value that determines upper limit of small mainstems.
 *
 * @constant
 */
export const MAINSTEM_DRAINAGE_SMALL = 160;
/**
 * Define outlet_drainagearea_sqkm value that determines upper limit of medium mainstems.
 * Any values larger than this are considered large mainstems
 *
 * @constant
 */
export const MAINSTEM_DRAINAGE_MEDIUM = 1600;

const LARGE_MAINSTEM_EXPRESSION: FilterSpecification = [
    '>',
    ['get', MAINSTEM_DRAINAGE_PROPERTY],
    MAINSTEM_DRAINAGE_MEDIUM,
];

const MEDIUM_FILTER_MAINSTEM_EXPRESSION: FilterSpecification = [
    '>',
    ['get', MAINSTEM_DRAINAGE_PROPERTY],
    MAINSTEM_DRAINAGE_SMALL,
];

export const MAINSTEM_FILTER: ExpressionSpecification = [
    'step',
    ['zoom'],

    false,
    LARGE_MAINSTEM_VISIBLE_ZOOM,
    LARGE_MAINSTEM_EXPRESSION,

    MEDIUM_MAINSTEM_VISIBLE_ZOOM,
    MEDIUM_FILTER_MAINSTEM_EXPRESSION,

    SMALL_MAINSTEM_VISIBLE_ZOOM,
    true, // Allow all
];

export const MAINSTEM_OPACITY_EXPRESSION: ExpressionSpecification = [
    'step',
    ['zoom'],
    0.3,
    MAINSTEM_OPACITY_ZOOM,
    0.8,
];

export const MAINSTEM_WIDTH_EXPRESSION: ExpressionSpecification = [
    'step',
    ['get', MAINSTEM_DRAINAGE_PROPERTY],
    MAINSTEM_SMALL_LINE_WIDTH,
    MAINSTEM_DRAINAGE_SMALL,
    MAINSTEM_MEDIUM_LINE_WIDTH,
    MAINSTEM_DRAINAGE_MEDIUM,
    MAINSTEM_LARGE_LINE_WIDTH,
];

export const GHOST_SUFFIX = '-ghost';

export const MAINSTEM_GHOST_WIDTH_EXPRESSION: ExpressionSpecification = [
    'step',
    ['get', MAINSTEM_DRAINAGE_PROPERTY],
    MAINSTEM_SMALL_LINE_WIDTH + getPadding('small'),

    MAINSTEM_DRAINAGE_SMALL,
    MAINSTEM_MEDIUM_LINE_WIDTH + getPadding('medium'),

    MAINSTEM_DRAINAGE_MEDIUM,
    MAINSTEM_LARGE_LINE_WIDTH + getPadding('large'),
];

export const MAINSTEM_COLOR_EXPRESSION: ExpressionSpecification = [
    'step',
    ['get', MAINSTEM_DRAINAGE_PROPERTY],
    getColor('small'),
    MAINSTEM_DRAINAGE_SMALL,
    getColor('medium'),
    MAINSTEM_DRAINAGE_MEDIUM,
    getColor('large'),
];

export const EXTENT: LngLatBoundsLike = [
    [-131.64056316119957, 22.255464665830075], // SW
    [-64.97552409869952, 53.97348384366967], // NE
];

export const MAX_BOUNDS: LngLatBoundsLike = [
    [-152.6452743774137, 10.69262992896131], // SW
    [-58.45279289234608, 59.31949812711758], // NE
];

export const APPLICATION_PREFIX = 'expl-application';

export const REGISTERED_PREFIXES = [APPLICATION_PREFIX] as const;

export const TERRAIN_EXAGGERATION = 1;

export enum SourceId {
    // Shared
    MajorRivers = `${APPLICATION_PREFIX}-major-rivers-source`,

    // Mainstem Explorer
    AssociatedData = `${APPLICATION_PREFIX}-associated-data-source`,
    SummaryPoints = `${APPLICATION_PREFIX}-summary-points-source`,
    GeocoderResult = `${APPLICATION_PREFIX}-geocoder-result-source`,
    HUC2GeoJSON = `${APPLICATION_PREFIX}-huc-02-geojson-source`, // HUC2 Center Points
    HUC2Expl = `${APPLICATION_PREFIX}-hu02-expl-source`,

    // River Runner
    RiverRunnerFlowlines = `${APPLICATION_PREFIX}-river-runner-flowlines-source`,
    Terrain = `${APPLICATION_PREFIX}-terrain-source`,

    // Reference Server Collections
    Mainstems = `${APPLICATION_PREFIX}-mainstems_v3-source`, // Also core to Mainstem Explorer
    Gages = `${APPLICATION_PREFIX}-gages-source`,
    Dams = `${APPLICATION_PREFIX}-dams-source`,

    HUC2 = `${APPLICATION_PREFIX}-hu02-source`,
    HUC4 = `${APPLICATION_PREFIX}-hu04-source`,
    HUC6 = `${APPLICATION_PREFIX}-hu06-source`,
    HUC8 = `${APPLICATION_PREFIX}-hu08-source`,
    HUC10 = `${APPLICATION_PREFIX}-hu10-source`,
    HUC12 = `${APPLICATION_PREFIX}-hu12-source`,

    USGSNationalAquifers = `${APPLICATION_PREFIX}-nat_aq-source`,
    USGSPrincipalAquifers = `${APPLICATION_PREFIX}-principal_aq-source`,
    USGSSecondaryHydrogeologicRegions = `${APPLICATION_PREFIX}-sec_hydrg_reg-source`,

    PublicWaterSystems = `${APPLICATION_PREFIX}-pws-source`,
    States = `${APPLICATION_PREFIX}-states-source`,
    Counties = `${APPLICATION_PREFIX}-counties-source`,
    //	Federally recognized American Indian/Alaska Native Areas/Hawaiian Home Lands (AIANNH)
    AIANNH = `${APPLICATION_PREFIX}-aiannh-source`,
    CoreBasedStatisticalAreas = `${APPLICATION_PREFIX}-cbsa-source`,
    UrbanAreas = `${APPLICATION_PREFIX}-ua10-source`,
    Places = `${APPLICATION_PREFIX}-places-source`,
    Level3Ecoregions = `${APPLICATION_PREFIX}-ecoregions-level_3-source`, // Source layer: us_eco_l3
}

export enum LayerId {
    MajorRivers = `${APPLICATION_PREFIX}-major-rivers-layer`,

    AssociatedData = `${APPLICATION_PREFIX}-associated-data-layer`,
    SummaryPoints = `${APPLICATION_PREFIX}-summary-points-layer`,
    MainstemsHighlight = `${APPLICATION_PREFIX}-mainstems-highlight-layer`,

    GeocoderResultLine = `${APPLICATION_PREFIX}-geocoder-result-line-layer`,
    GeocoderResultCircle = `${APPLICATION_PREFIX}-geocoder-result-circle-layer`,

    RiverRunnerFlowlines = `${APPLICATION_PREFIX}-river-runner-flowlines-layer`,

    HUC2Expl = `${APPLICATION_PREFIX}-hu02-expl-layer`,

    Mainstems = `${APPLICATION_PREFIX}-mainstems-layer`,
    Gages = `${APPLICATION_PREFIX}-gages-layer`,
    Dams = `${APPLICATION_PREFIX}-dams-layer`,

    HUC2 = `${APPLICATION_PREFIX}-hu02-layer`,
    HUC4 = `${APPLICATION_PREFIX}-hu04-layer`,
    HUC6 = `${APPLICATION_PREFIX}-hu06-layer`,
    HUC8 = `${APPLICATION_PREFIX}-hu08-layer`,
    HUC10 = `${APPLICATION_PREFIX}-hu10-layer`,
    HUC12 = `${APPLICATION_PREFIX}-hu12-layer`,

    USGSNationalAquifers = `${APPLICATION_PREFIX}-nat_aq-layer`,
    USGSPrincipalAquifers = `${APPLICATION_PREFIX}-principal_aq-layer`,
    USGSSecondaryHydrogeologicRegions = `${APPLICATION_PREFIX}-sec_hydrg_reg-layer`,

    PublicWaterSystems = `${APPLICATION_PREFIX}-pws-layer`,
    States = `${APPLICATION_PREFIX}-states-layer`,
    Counties = `${APPLICATION_PREFIX}-counties-layer`,

    AIANNH = `${APPLICATION_PREFIX}-aiannh-layer`,
    CoreBasedStatisticalAreas = `${APPLICATION_PREFIX}-cbsa-layer`,
    UrbanAreas = `${APPLICATION_PREFIX}-ua10-layer`,
    Places = `${APPLICATION_PREFIX}-places-layer`,
    Level3Ecoregions = `${APPLICATION_PREFIX}-ecoregions-level_3-layer`,
}

export enum SubLayerId {
    AssociatedDataClusters = `${APPLICATION_PREFIX}-associated-data-clusters-sub-layer`,
    AssociatedDataClusterCount = `${APPLICATION_PREFIX}-associated-data-cluster-count-sub-layer`,
    AssociatedDataUnclustered = `${APPLICATION_PREFIX}-associated-data-unclustered-point-sub-layer`,

    SummaryPointsSiteName = `${APPLICATION_PREFIX}-summary-points-site-name-sub-layer`,
    SummaryPointsTotal = `${APPLICATION_PREFIX}-summary-points-site-total-sub-layer`,

    RiverRunnerFlowlinesMain = `${APPLICATION_PREFIX}-river-runner-flowlines-main-sub-layer`,
    RiverRunnerFlowlinesOutline = `${APPLICATION_PREFIX}-river-runner-flowlines-outline-sub-layer`,
    RiverRunnerFlowlinesHighlight = `${APPLICATION_PREFIX}-river-runner-flowlines-highlight-sub-layer`,

    MainstemsGhost = LayerId.Mainstems + GHOST_SUFFIX,

    HUC2Labels = `${APPLICATION_PREFIX}-hu02-expl-labels-sub-layer`,
    HUC2ExplFill = `${APPLICATION_PREFIX}-hu02-expl-fill-sub-layer`,

    HUC2Fill = `${APPLICATION_PREFIX}-hu02-fill-sub-layer`,
    HUC2Outline = `${APPLICATION_PREFIX}-hu02-outline-sub-layer`,

    HUC4Fill = `${APPLICATION_PREFIX}-hu04-fill-sub-layer`,
    HUC4Outline = `${APPLICATION_PREFIX}-hu04-outline-sub-layer`,

    HUC6Fill = `${APPLICATION_PREFIX}-hu06-fill-sub-layer`,
    HUC6Outline = `${APPLICATION_PREFIX}-hu06-outline-sub-layer`,

    HUC8Fill = `${APPLICATION_PREFIX}-hu08-fill-sub-layer`,
    HUC8Outline = `${APPLICATION_PREFIX}-hu08-outline-sub-layer`,

    HUC10Fill = `${APPLICATION_PREFIX}-hu10-fill-sub-layer`,
    HUC10Outline = `${APPLICATION_PREFIX}-hu10-outline-sub-layer`,

    HUC12Fill = `${APPLICATION_PREFIX}-hu12-fill-sub-layer`,
    HUC12Outline = `${APPLICATION_PREFIX}-hu12-outline-sub-layer`,

    USGSNationalAquifersFill = `${APPLICATION_PREFIX}-nat_aq-fill-sub-layer`,
    USGSNationalAquifersOutline = `${APPLICATION_PREFIX}-nat_aq-outline-sub-layer`,

    USGSPrincipalAquiferFill = `${APPLICATION_PREFIX}-principal_aq-fill-sub-layer`,
    USGSPrincipalAquiferOutline = `${APPLICATION_PREFIX}-principal_aq-outline-sub-layer`,

    USGSSecondaryHydrogeologicRegionsFill = `${APPLICATION_PREFIX}-sec_hydrg_reg-fill-sub-layer`,
    USGSSecondaryHydrogeologicRegionsOutline = `${APPLICATION_PREFIX}-sec_hydrg_reg-outline-sub-layer`,

    PublicWaterSystemsFill = `${APPLICATION_PREFIX}-pws-fill-sub-layer`,
    PublicWaterSystemsOutline = `${APPLICATION_PREFIX}-pws-outline-sub-layer`,

    StateFill = `${APPLICATION_PREFIX}-states-fill-sub-layer`,
    StateOutline = `${APPLICATION_PREFIX}-states-outline-sub-layer`, // This layer is used as a reference in the river runner screenshot map

    CountiesFill = `${APPLICATION_PREFIX}-counties-fill-sub-layer`,
    CountiesOutline = `${APPLICATION_PREFIX}-counties-outline-sub-layer`,

    AIANNHFill = `${APPLICATION_PREFIX}-aiannh-fill-sub-layer`,
    AIANNHOutline = `${APPLICATION_PREFIX}-aiannh-outline-sub-layer`,

    CoreBasedStatisticalAreasFill = `${APPLICATION_PREFIX}-cbsa-fill-sub-layer`,
    CoreBasedStatisticalAreasOutline = `${APPLICATION_PREFIX}-cbsa-outline-sub-layer`,

    UrbanAreasFill = `${APPLICATION_PREFIX}-ua10-fill-sub-layer`,
    UrbanAreasOutline = `${APPLICATION_PREFIX}-ua10-outline-sub-layer`,

    PlacesFill = `${APPLICATION_PREFIX}-places-fill-sub-layer`,
    PlacesOutline = `${APPLICATION_PREFIX}-places-outline-sub-layer`,

    Level3EcoregionsFill = `${APPLICATION_PREFIX}-ecoregions-level_3-fill-sub-layer`,
    Level3EcoregionsOutline = `${APPLICATION_PREFIX}-ecoregions-level_3-outline-sub-layer`,
}

export const allLayerIds = [
    ...Object.values(LayerId),
    ...Object.values(SubLayerId),
];
