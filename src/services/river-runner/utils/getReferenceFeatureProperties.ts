import { LayerId, SubLayerId } from '@/app/features/MainMap/consts';
import { TTypedFeature } from '@/services/river-runner/types';

export const getReferenceFeatureProperties = (
    feature: TTypedFeature
): Record<string, string | number> => {
    switch (feature.layer.id) {
        case LayerId.Mainstems:
            return {};

        case LayerId.Gages:
            return {};

        case LayerId.Dams:
            return {};

        case LayerId.HUC2:
        case SubLayerId.HUC2Labels:
        case SubLayerId.HUC2Fill:
        case SubLayerId.HUC2Outline:
            return {};

        case LayerId.HUC4:
        case SubLayerId.HUC4Fill:
        case SubLayerId.HUC4Outline:
            return {};

        case LayerId.HUC6:
        case SubLayerId.HUC6Fill:
        case SubLayerId.HUC6Outline:
            return {};

        case LayerId.HUC8:
        case SubLayerId.HUC8Fill:
        case SubLayerId.HUC8Outline:
            return {};

        case LayerId.HUC10:
        case SubLayerId.HUC10Fill:
        case SubLayerId.HUC10Outline:
            return {};

        case LayerId.HUC12:
        case SubLayerId.HUC12Fill:
        case SubLayerId.HUC12Outline:
            return {};

        case LayerId.USGSNationalAquifers:
        case SubLayerId.USGSNationalAquifersFill:
        case SubLayerId.USGSNationalAquifersOutline:
            return {};

        case LayerId.USGSPrincipalAquifers:
        case SubLayerId.USGSPrincipalAquiferFill:
        case SubLayerId.USGSPrincipalAquiferOutline:
            return {};

        case LayerId.USGSSecondaryHydrogeologicRegions:
        case SubLayerId.USGSSecondaryHydrogeologicRegionsFill:
        case SubLayerId.USGSSecondaryHydrogeologicRegionsOutline:
            return {};

        case LayerId.PublicWaterSystems:
        case SubLayerId.PublicWaterSystemsFill:
        case SubLayerId.PublicWaterSystemsOutline:
            return {};

        case LayerId.States:
        case SubLayerId.StateFill:
        case SubLayerId.StateOutline:
            return {};

        case LayerId.Counties:
        case SubLayerId.CountiesFill:
        case SubLayerId.CountiesOutline:
            return {};

        case LayerId.AIANNH:
        case SubLayerId.AIANNHFill:
        case SubLayerId.AIANNHOutline:
            return {};

        case LayerId.CoreBasedStatisticalAreas:
        case SubLayerId.CoreBasedStatisticalAreasFill:
        case SubLayerId.CoreBasedStatisticalAreasOutline:
            return {};

        case LayerId.UrbanAreas:
        case SubLayerId.UrbanAreasFill:
        case SubLayerId.UrbanAreasOutline:
            return {};

        case LayerId.Places:
        case SubLayerId.PlacesFill:
        case SubLayerId.PlacesOutline:
            return {};

        case LayerId.Level3Ecoregions:
        case SubLayerId.Level3EcoregionsFill:
        case SubLayerId.Level3EcoregionsOutline:
            return {};

        default:
            return {};
    }
};
