import { GeoJSONFeature } from 'mapbox-gl';
import { TTypedFeature } from '../../../../services/river-runner/types';
import { Typography } from '@/app/components/common/Typography';
import { LayerId, SubLayerId } from '@/app/features/MainMap/consts';
import CloseButton from '@/app/components/common/CloseButton';
import { getLayerName } from '@/app/features/MainMap/config';
import { Feature } from 'geojson';

type Props = {
    feature: GeoJSONFeature | Feature;
    close: () => void;
};

const RiverRunnerPopup: React.FC<Props> = (props) => {
    const { feature, close } = props;

    const typedFeature = feature as TTypedFeature;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    // const properties = getReferenceFeatureProperties(typedFeature);

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center p-2">
                <Typography variant="body-large" className="text-xl">
                    <strong>
                        {getLayerName(
                            String(typedFeature.layer?.id) as
                                LayerId | SubLayerId
                        )}
                    </strong>{' '}
                    — {typedFeature.properties.fid}
                </Typography>
                <CloseButton onClick={close} className="text-black" />
            </div>
        </div>
    );
};

export default RiverRunnerPopup;
