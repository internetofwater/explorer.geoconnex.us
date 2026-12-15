'use client';

import ReactSelect, {
    DESELECT_ALL_VALUE,
    SELECT_ALL_VALUE,
} from '@/app/components/common/ReactSelect';
import { TOption } from '@/app/components/common/ReactSelect/types';
import { Typography } from '@/app/components/common/Typography';
import { REFERENCE_LAYERS } from '@/services/river-runner/config';
import { useMemo } from 'react';
import { MultiValue, SingleValue } from 'react-select';
import { getLayerName } from '@/app/features/MainMap/config';
import { LayerId } from '@/app/features/MainMap/consts';

type Props = {
    referenceLayers: LayerId[];
    onReferenceLayersChange: (
        referenceLayers: Props['referenceLayers']
    ) => void;
    disabled?: boolean;
};

export const ReferenceLayersSelect: React.FC<Props> = (props) => {
    const {
        referenceLayers,
        onReferenceLayersChange,
        disabled = false,
    } = props;

    const handleChange = (
        option: SingleValue<TOption<string>> | MultiValue<TOption<string>>
    ) => {
        if (!option) {
            return;
        }

        if (Array.isArray(option)) {
            const values = (option as TOption<string>[]).map(
                ({ value }) => value
            );

            if (values.includes(SELECT_ALL_VALUE)) {
                const allDistributionNames = structuredClone(REFERENCE_LAYERS);
                onReferenceLayersChange(allDistributionNames);
                return;
            }

            if (values.includes(DESELECT_ALL_VALUE)) {
                onReferenceLayersChange([]);
                return;
            }

            onReferenceLayersChange(values as LayerId[]);
        } else {
            const { value } = option as TOption<string>;
            if (value === SELECT_ALL_VALUE) {
                const allDistributionNames = structuredClone(REFERENCE_LAYERS);
                onReferenceLayersChange(allDistributionNames);

                return;
            }

            if (value === DESELECT_ALL_VALUE) {
                onReferenceLayersChange([]);
                return;
            }

            const newReferenceLayers = referenceLayers.includes(
                value as LayerId
            )
                ? referenceLayers.filter((item) => item !== (value as LayerId))
                : [...referenceLayers, value];
            onReferenceLayersChange(newReferenceLayers as LayerId[]);
        }
    };

    const options: TOption<string>[] = useMemo(() => {
        return REFERENCE_LAYERS.map((layerId) => ({
            value: layerId,
            label: getLayerName(layerId),
        }));
    }, []);

    const selectedOptions: TOption<string>[] = useMemo(
        () =>
            options.filter(({ value }) =>
                referenceLayers.includes(value as LayerId)
            ),
        [options, referenceLayers]
    );

    return (
        <div className="w-full max-w-full pl-4 mt-4">
            <label htmlFor="river-runner-ref-layers-select">
                <Typography variant="body" as="span">
                    Reference Collections
                </Typography>
            </label>
            <ReactSelect
                id="river-runner-ref-layers-select"
                options={options}
                value={selectedOptions}
                onChange={handleChange}
                customClassnames={{
                    control: '!w-full !min-h-[8.125rem]',
                    container: 'max-w-full',
                }}
                isMulti
                isAllSelectable
                isDisabled={disabled}
                closeMenuOnSelect={false}
                blurInputOnSelect={false}
            />
        </div>
    );
};
