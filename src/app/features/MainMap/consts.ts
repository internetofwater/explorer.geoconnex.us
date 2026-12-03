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

export const TERRAIN_EXAGERATION = 1.7;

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
    Terrain = `${APPLICATION_PREFIX}-terrain`,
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
    StateOutlines = `${APPLICATION_PREFIX}-states-outline`, // This layer is used as a reference in the river runner screenshot map
    RiverRunnerFlowlinesMain = `${APPLICATION_PREFIX}-river-runner-flowlines-main`,
    RiverRunnerFlowlinesOutline = `${APPLICATION_PREFIX}-river-runner-flowlines-outline`,
    RiverRunnerFlowlinesHighlight = `${APPLICATION_PREFIX}-river-runner-flowlines-highlight`,
}

export const allLayerIds = [
    ...Object.values(LayerId),
    ...Object.values(SubLayerId),
];
