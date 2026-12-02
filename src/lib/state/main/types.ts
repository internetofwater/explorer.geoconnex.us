import { FeatureCollection, Point } from 'geojson';
import { LayerId, SubLayerId } from '@/app/features/MainMap/consts';
import { Dataset } from '@/app/types';
import { BasemapStyles } from '@/app/components/Map/types';
import { TDatasetCount } from '@/sparql/queries/getDatasetCount';
import { TTotalSites } from '@/sparql/queries/getTotalSites';
import { TVariablesMeasured } from '@/sparql/queries/getVariablesMeasured';
import { TTypes } from '@/sparql/queries/getTypes';
import { TDistributionNames } from '@/sparql/queries/getDistributionNames';
import type { GeocoderResult } from '@/app/hooks/useGeocoder';

export type SummaryData = Record<string, number>;

export type MainstemMetrics = {
    id: string;
    name: string;
    length: number;
    datasetCount: TDatasetCount;
    totalSites: TTotalSites;
    variables: TVariablesMeasured;
    distributionNames: TDistributionNames;
    types: TTypes;
};

export type Summary = {
    id: string;
    name: string;
    length: number;
    totalDatasets: number;
    totalSites: number;
    variables: SummaryData;
    types: SummaryData;
};

export const enum EOverlay {
    Help = 'help',
    Mainstem = 'mainstem',
}

export const MODE = {
    RiverRunner: 'river-runner',
    Mainstems: 'mainstems',
} as const;

export type TMode = (typeof MODE)[keyof typeof MODE];

export type InitialState = {
    mode: TMode;
    showSidePanel: boolean;
    showHelp: boolean;
    showResults: boolean;
    selectedBasemap: BasemapStyles;
    overlay: EOverlay | null;
    mapMoved: number | null;
    hoverId: string | null;
    searchResultIds: string[];
    status: string;
    error: string | null;
    datasets: FeatureCollection<Point, Dataset>;
    view: 'map' | 'table' | 'about';
    visibleLayers: {
        [LayerId.MajorRivers]: boolean;
        [LayerId.HUC2Boundaries]: boolean;
        [LayerId.Mainstems]: boolean;
        [SubLayerId.HUC2BoundaryLabels]: boolean;
        [LayerId.AssociatedData]: boolean;
        [SubLayerId.AssociatedDataClusterCount]: boolean;
        [SubLayerId.AssociatedDataClusters]: boolean;
        [SubLayerId.AssociatedDataUnclustered]: boolean;
    };
    filter: {
        distributionNames?: string[];
        siteNames?: string[];
        types?: string[];
        variables?: string[];
        startTemporalCoverage?: string;
        endTemporalCoverage?: string;
    };
    geocoderResult: GeocoderResult | null;
};
