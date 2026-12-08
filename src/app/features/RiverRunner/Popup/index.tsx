import { GeoJSONFeature } from 'mapbox-gl';
import { getReferenceFeatureProperties } from '../../../../services/river-runner/utils/getReferenceFeatureProperties';
import { TTypedFeature } from '../../../../services/river-runner/types';
import { Typography } from '@/app/components/common/Typography';
import { LayerId, SubLayerId } from '@/app/features/MainMap/consts';
import CloseButton from '@/app/components/common/CloseButton';
import { getLayerName } from '@/app/features/MainMap/config';
import IconButton from '@/app/components/common/IconButton';
import Previous from '@/app/assets/icons/Previous';
import Next from '@/app/assets/icons/Next';

type Props = {
    feature: GeoJSONFeature;
    close: () => void;
    onNextFeature: () => void;
    onPreviousFeature: () => void;
    onNextFeatureGroup: () => void;
    onPreviousFeatureGroup: () => void;
};

const RiverRunnerPopup: React.FC<Props> = (props) => {
    const {
        feature,
        close,
        onNextFeature,
        onPreviousFeature,
        onNextFeatureGroup,
        onPreviousFeatureGroup,
    } = props;

    const typedFeature = feature as TTypedFeature;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const properties = getReferenceFeatureProperties(typedFeature);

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
            <a href={typedFeature.properties.uri} target="_blank">
                {typedFeature.properties.uri}
            </a>
            <div className="flex justify-between items-center p-2">
                <IconButton
                    className="rounded-none"
                    onClick={onPreviousFeature}
                >
                    <Previous />
                </IconButton>
                <IconButton className="rounded-none" onClick={onNextFeature}>
                    <Next />
                </IconButton>
            </div>
            <div className="flex justify-between items-center p-2">
                <IconButton
                    className="rounded-none"
                    onClick={onPreviousFeatureGroup}
                >
                    <Previous />
                </IconButton>
                <IconButton
                    className="rounded-none"
                    onClick={onNextFeatureGroup}
                >
                    <Next />
                </IconButton>
            </div>
        </div>
    );
};

export default RiverRunnerPopup;
