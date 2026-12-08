import { useCallback, useEffect, useState, useRef } from 'react';
import { useDispatch } from 'react-redux';
import debounce from 'lodash.debounce';
import { Typography } from '@/app/components/common/Typography';
import { setHoverId } from '@/lib/state/main/slice';
import { MainstemMetrics as SummaryObject } from '@/lib/state/main/types';
import { MainstemData } from '@/app/types';
import { AppDispatch } from '@/lib/state/store';
import { SimpleSummary } from '@/app/features/SidePanel/Summary/Simple';
import { loadingManager } from '@/managers/init';
import { LOADING_TYPE } from '@/lib/state/loading/types';
import { datasetService } from '@/services/init/init';
import { setMetrics, setTarget } from '@/lib/state/mainstem/slice';
import OpenIcon from '@/app/assets/icons/Open';
import { useAppSelector } from '@/lib/state/hooks';

type Props = {
    results: MainstemData[];
};

/**
 * This component fetches and displays datasets for mainstem search results.
 * It uses debounced fetching to optimize performance and avoid unnecessary requests.
 * The component handles hover and focus events to fetch and display summary data.
 *
 * Props:
 * - results: Array of MainstemData objects representing the search results.
 *
 * @component
 */
export const Results: React.FC<Props> = (props) => {
    const { results } = props;

    const selectedMainstem = useAppSelector((s) => s.mainstem.selected);

    const [summary, setSummary] = useState<SummaryObject | null>(null);

    const dispatch: AppDispatch = useDispatch();

    const controller = useRef<AbortController>(null);
    const isMounted = useRef(true);

    const getSummary = async (mainstem: MainstemData) => {
        if (
            (summary && summary.id === mainstem.id) ||
            loadingManager.has({ type: LOADING_TYPE.Datasets }) // TODO: is this needed?
        ) {
            return;
        }

        const loadingInstance = loadingManager.add(
            `Fetching summary for mainstem with identifier: ${mainstem.id}`,
            LOADING_TYPE.ResultsHover
        );

        try {
            if (controller.current) {
                controller.current.abort(`New request for id: ${mainstem.id}`);
            }
            controller.current = new AbortController();

            // Fetch the complete mainstem data with included datasets
            const partialSummary = await datasetService.getSummary(
                mainstem.uri,
                { signal: controller.current.signal }
            );

            const summary: SummaryObject = {
                ...partialSummary,
                id: mainstem.id,
                name: mainstem.name_at_outlet,
                length: mainstem.outlet_drainagearea_sqkm,
            };

            setSummary(summary);
        } catch (error) {
            // Abort signals can come in 2 variants
            if (
                (error as Error)?.name === 'AbortError' ||
                (typeof error === 'string' &&
                    error.includes('New request for id:')) ||
                error === 'Component unmount' ||
                error === 'Row no longer hovered'
            ) {
                console.log('Fetch request canceled');
            } else {
                console.error('Error fetching datasets: ', error);
            }
        } finally {
            loadingManager.remove(loadingInstance);
        }
    };

    const debouncedGetSummary = useCallback(
        debounce((mainstem: MainstemData) => getSummary(mainstem), 300),
        [summary]
    );

    useEffect(() => {
        return () => {
            isMounted.current = false;
            debouncedGetSummary.cancel();
            if (controller.current) {
                controller.current.abort('Component unmount');
            }
        };
    }, []);

    useEffect(() => {
        return () => {
            debouncedGetSummary.cancel();
        };
    }, [debouncedGetSummary]);

    const handleClick = (result: MainstemData) => {
        dispatch(setTarget(result));
        if (summary && summary.id === result.id) {
            dispatch(setMetrics(summary));
        }
    };

    const handleMouseLeave = () => {
        dispatch(setHoverId(null));
        debouncedGetSummary.cancel();
        if (controller.current) {
            controller.current.abort('Row no longer hovered');
        }
    };

    return (
        <div
            className="w-full"
            onMouseLeave={handleMouseLeave}
            aria-live="polite"
        >
            <ul aria-label="Search results">
                {results.map((result, index) => {
                    const id = result.id;

                    return (
                        <li
                            key={index}
                            tabIndex={0}
                            className={`${id === selectedMainstem?.id ? 'border-l-8 border-solid border-l-[#10B0AD] pl-1.5' : 'pl-4'} py-3.5 pr-3.5 cursor-pointer hover:bg-gray-100 border-b transition-[padding]`}
                            onClick={() => {
                                void handleClick(result);
                            }}
                            onMouseOver={() => {
                                dispatch(setHoverId(id));
                                void debouncedGetSummary(result);
                            }}
                            onMouseLeave={handleMouseLeave}
                            onFocus={() => {
                                dispatch(setHoverId(id));
                                void debouncedGetSummary(result);
                            }}
                            onBlur={() => {
                                debouncedGetSummary.cancel();
                            }}
                            title={`${result.name_at_outlet} - ${result.id}`}
                            role="option"
                            aria-selected={
                                summary !== null && summary.id === id
                            }
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    void handleClick(result);
                                }
                            }}
                        >
                            <div className="flex flex-row justify-between items-center">
                                <Typography variant="body">
                                    <strong>{result.name_at_outlet}</strong>
                                </Typography>
                                <OpenIcon className="w-5 h-5" />
                            </div>
                            <Typography variant="body">{result.uri}</Typography>
                            {summary !== null && summary.id === id && (
                                <SimpleSummary
                                    summary={summary}
                                    exclusions={{ name: true }}
                                />
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};
