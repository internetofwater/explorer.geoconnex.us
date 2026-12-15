export type TReferenceFeatureProperties = {
    id: string | number;
    fid: number;
    uri: string;
};

export type TGageProperties = TReferenceFeatureProperties & {
    id: number;

    name: string;
    description: string;

    subjectof: string;

    provider: string;
    provider_id: string;

    nhdpv2_reachcode: string;
    nhdpv2_reach_measure: number;
    nhdpv2_comid: number;

    nhdpv2_totdasqkm: number;
    nhdpv2_link_source: string;
    nhdpv2_offset_m: number;

    gage_totdasqkm: number;
    dasqkm_diff: number;

    mainstem_uri: string;

    nws_url: string | null;
    hivis_camera_url: string | null;

    cluster: string;
};

export type TDamProperties = TReferenceFeatureProperties & {
    id: number;

    name: string;
    description: string;

    subjectof: string;

    provider: string;
    provider_id: string;

    nhdpv2_comid: string;

    nhdpv2_reachcode_uri: string | null;
    nhdpv2_reachcode: string | null;
    nhdpv2_reach_measure: number | null;

    drainage_area_sqkm: number;
    drainage_area_sqkm_nhdpv2: number;

    index_type: string;

    mainstem_uri: string | null;

    feature_data_source: string;
};

type THUCPropertiesBase = TReferenceFeatureProperties & {
    name: string;
    gnis_url?: string;
    gnis_id?: number | null;
    loaddate?: string;
};

type THUCProperties<
    TLevel extends 'huc2' | 'huc4' | 'huc6' | 'huc8' | 'huc10' | 'huc12',
> = THUCPropertiesBase & {
    [K in TLevel]: string;
};

export type THUC2Properties = THUCProperties<'huc2'>;
export type THUC4Properties = THUCProperties<'huc4'>;
export type THUC6Properties = THUCProperties<'huc6'>;
export type THUC8Properties = THUCProperties<'huc8'>;
export type THUC10Properties = THUCProperties<'huc10'>;
export type THUC12Properties = THUCProperties<'huc12'>;

export type TUSGSNationalAquiferProperties = TReferenceFeatureProperties & {
    link: string;
    nat_aqfr_cd: string;

    aq_name: string;
    aq_code: number;

    rock_name: string;
    rock_type: number;

    sameas: string;

    valid_states: string;

    gis_metadata: string;
    gis_data: string;

    gis_metadata2?: string;
    gis_data2?: string;
};

export type TUSGSPrincipalAquiferProperties = TReferenceFeatureProperties & {
    sameas: string;

    aq_code: number;
    aq_name: string;

    rock_name: string;
    rock_type: number;
};

export type TUSGSSecondaryHydrogeologicRegionProperties =
    TReferenceFeatureProperties & {
        id: string;
        shr: string;

        primarylit: string;
        type: string;

        geologicpr: string;
        subprovinc: string;
    };

export type TPublicWaterSystemProperties = TReferenceFeatureProperties & {
    pwsid: string;
    pws_name: string;

    primacy_agency_code: string;
    state_code: string;

    city_served: string | null;
    county_served: string | null;

    population_served_count: number;
    service_connections_count: number;

    owner_type_code: string;

    is_wholesaler_ind: boolean;

    primacy_type: string;
    primary_source_code: string;

    tier: string;

    centroid_lat: number;
    centroid_lon: number;
    centroid_quality: string;

    pred_05: number;
    pred_50: number;
    pred_95: number;

    source_url: string;
    data_source: string;

    contact_email: string;

    source_date: string;
    contribution_date: string;

    service_area_type: string;
    primary_water_source: string;

    sdwis_link: string;

    place_uri: string;
    wholesaler: string;

    state_uri: string | null;

    boundary_type: string;
};

export type TStateProperties = TReferenceFeatureProperties & {
    statefp: string;
    statens: string;
    affgeoid: string;
    geoid: string;
    stusps: string;
    name: string;
    lsad: string;
    census_profile: string;
};

export type TCountyProperties = TReferenceFeatureProperties & {
    statefp: string;
    countyfp: string;
    countyns: string;
    affgeoid: string;
    geoid: string;
    name: string;
    lsad: string;
    census_profile: string;
};

export type TAIANNHProperties = TReferenceFeatureProperties & {
    aiannhce: string;
    aiannhns: string;
    affgeoid: string;
    geoid: string;
    name: string;
    lsad: string;
};

export type TCoreBasedStatisticalAreaProperties =
    TReferenceFeatureProperties & {
        csafp: string | null;
        cbsafp: string;
        affgeoid: string;
        geoid: string;
        name: string;
        lsad: string;
    };

export type TUrbanAreaProperties = TReferenceFeatureProperties & {
    uace10: string;
    affgeoid10: string;
    geoid10: string;
    name10: string;
    lsad10: string;
    uatyp10: string;
    aland10: number;
    awater10: number;
};

export type TPlaceProperties = TReferenceFeatureProperties & {
    statefp: string;
    placefp: string;
    placens: string;
    affgeoid: string;
    geoid: string;
    name: string;
    lsad: string;
    census_profile: string;
};

export type TLevel3EcoregionProperties = TReferenceFeatureProperties & {
    us_l3code: string;
    us_l3name: string;

    na_l3code: string;
    na_l3name: string;

    na_l2code: string;
    na_l2name: string;

    na_l1code: string;
    na_l1name: string;

    l3_key: string;
    l2_key: string;
    l1_key: string;

    shape_leng: number;
    shape_area: number;

    geoconnex_pid: string;
};
