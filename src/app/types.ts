import type { LngLatBoundsLike } from 'mapbox-gl';
/**
 * Primary mainstem data type. Excluding datasets property.
 *
 *
 * @interface
 */
// When requesting from /items contains just below.
// When requesting from /items/[uri] contains an additional optional
// key 'datasets' containing 0 -> 100,000 objects containing the properties
// in type Datasets.
/**
 * Canonical representation of a river mainstem from the Internet of Water
 * Reference Rivers dataset.
 *
 * A mainstem represents the primary upstream-to-downstream flow path of a river
 * network and is exposed through the Geoconnex reference system. Mainstems
 * provide stable identifiers and crosswalks between multiple hydrography
 * datasets (NHDPlusV2, NHDPlusHR, RF1, WBD HUC12, etc.).
 *
 * Key guarantees:
 * - Each mainstem has a unique `id` and `uri`.
 * - Geometry is represented as a single LINESTRING.
 * - Active mainstems have valid headwater and outlet references.
 * - Crosswalk identifiers map to exactly one mainstem.
 * - Names are descriptive only and must not be treated as identifiers.
 *
 * Reference:
 * https://geoconnex.us/ref/mainstems/{id}
 *
 * @type
 */
export type MainstemData = {
    /**
     * URI of the downstream mainstem this river flows into.
     *
     * Empty for terminal outlets (e.g. rivers that discharge directly
     * into an ocean, gulf, or other terminal water body).
     */
    downstream_mainstem_id: string;

    /**
     * Mainstem basin URIs that fully contain this mainstem.
     *
     * Rivers may belong to multiple encompassing basin hierarchies.
     */
    encompassing_mainstem_basins: string[];

    /**
     * HY_Features types associated with this feature.
     *
     * Typically contains:
     * - HY_FlowPath
     * - HY_WaterBody
     *
     * These indicate the feature is both a flow path and a linear
     * representation of a flowing waterbody.
     */
    featuretype: string[];

    /** Internal feature identifier from the source dataset. */
    fid: number;

    /**
     * Watershed Boundary Dataset (2020) HUC12 containing the headwaters.
     */
    head_2020huc12: string;

    /**
     * NHDPlusV1 COMID located at the upstream-most point of the mainstem.
     */
    head_nhdpv1_comid: number;

    /**
     * Geoconnex URI for the NHDPlusV2 COMID at the headwaters.
     *
     * Used as a stable crosswalk to legacy NHDPlusV2 data.
     */
    head_nhdpv2_comid: string;

    /**
     * Geoconnex URI for the NHDPlusV2-era HUC12 containing the headwaters.
     */
    head_nhdpv2huc12: string;

    /**
     * RF1 reach identifier at the headwaters.
     */
    head_rf1id: number;

    /**
     * Unique Geoconnex mainstem identifier.
     *
     * While named `id`, this value is typically represented as a string
     * in consumer applications and corresponds to the identifier portion
     * of `uri`.
     */
    id: string;

    /**
     * Total length of the mainstem path in kilometers.
     */
    lengthkm: number;

    /**
     * GNIS river name at the outlet location.
     *
     * This may differ from the upstream river name if the river changes
     * names along its course.
     */
    name_at_outlet: string;

    /**
     * GNIS identifier for `name_at_outlet`.
     */
    name_at_outlet_gnis_id: number;

    /**
     * Replacement mainstem URI(s) when this record has been superseded.
     *
     * Empty for active mainstems.
     */
    new_mainstemid: string;

    /**
     * Watershed Boundary Dataset (2020) HUC12 containing the outlet.
     */
    outlet_2020huc12: string;

    /**
     * Total upstream drainage area at the outlet in square kilometers.
     */
    outlet_drainagearea_sqkm: number;

    /**
     * NHDPlusV1 COMID located at the outlet.
     */
    outlet_nhdpv1_comid: number;

    /**
     * Geoconnex URI for the NHDPlusV2 COMID at the outlet.
     */
    outlet_nhdpv2_comid: string;

    /**
     * Geoconnex URI for the NHDPlusV2-era HUC12 containing the outlet.
     */
    outlet_nhdpv2huc12: string;

    /**
     * RF1 reach identifier at the outlet.
     */
    outlet_rf1id: number;

    /**
     * Indicates the mainstem has been retained for identifier stability
     * but is no longer actively maintained.
     *
     * When true, `new_mainstemid` may provide the replacement mainstem.
     */
    superseded: boolean;

    /**
     * Canonical Geoconnex URI for this mainstem.
     *
     * Example:
     * https://geoconnex.us/ref/mainstems/12345
     *
     * This should be treated as the primary externally-shareable identifier.
     */
    uri: string;
};

/**
 * Type containing properties of datasets.
 *
 * @type
 */
export type Dataset = {
    datasetDescription: string;
    distributionName: string;
    monitoringLocation: string;
    siteName: string;
    temporalCoverage: string;
    type: string;
    variableMeasured: string;
    variableUnit: string;
    wkt: string;
};

export interface StateData {
    affgeoid: string;
    census_profile: string;
    fid: number;
    geoid: string;
    lsad: string;
    name: string;
    statefp: string;
    statens: string;
    stusps: string;
    uri: string;
}

export interface HydratedStateData extends StateData {
    bounds: LngLatBoundsLike;
    id: string;
}

export interface CountyData {
    affgeoid: string;
    census_profile: string;
    countyfp: string;
    countyns: string;
    fid: number;
    geoid: string;
    lsad: string;
    name: string;
    statefp: string;
    uri: string;
}

export interface HydratedCountyData extends CountyData {
    bounds: LngLatBoundsLike;
    id: string;
    stateName: string;
}

export interface GnisData {
    feature_description: string;
    feature_name: string;
    geoconnex_sitemap: string;
    id: string;
    mainstem_uri: string;
}

export interface HydratedGnisData extends GnisData {
    bounds: LngLatBoundsLike;
}
