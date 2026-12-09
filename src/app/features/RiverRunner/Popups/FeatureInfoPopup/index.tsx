import { GeoJSONFeature } from 'mapbox-gl';
import { TTypedFeature } from '@/services/river-runner/types';
import { Typography } from '@/app/components/common/Typography';
import { LayerId } from '@/app/features/MainMap/consts';
import CloseButton from '@/app/components/common/CloseButton';
import { getShortName } from '@/app/features/MainMap/config';
import { Feature } from 'geojson';

type Props = {
    feature: GeoJSONFeature | Feature;
    layerId: LayerId;
    close: () => void;
    position?: 'Leaving' | 'Entering';
};

const FeatureInfoPopup: React.FC<Props> = (props) => {
    const { feature, layerId, close, position } = props;

    const typedFeature = feature as TTypedFeature;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    // const properties = getReferenceFeatureProperties(typedFeature);

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center gap-2 p-2">
                <Typography variant="body-large">
                    <strong>{getShortName(layerId)}</strong> —{' '}
                    {Boolean(position) && (
                        <>
                            <strong>{position}</strong>:{' '}
                        </>
                    )}
                    {typedFeature.id ??
                        typedFeature.properties?.id ??
                        typedFeature.properties.fid}
                </Typography>
                <div className="h-auto w-px self-stretch  bg-gray-500" />
                <CloseButton onClick={close} className="text-black" />
            </div>
        </div>
    );
};

export default FeatureInfoPopup;
