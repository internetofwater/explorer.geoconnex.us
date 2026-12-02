import { useEffect, useState } from 'react';
import Modal from '@/app/components/common/Modal';
import { Typography } from '@/app/components/common/Typography';
import { setShowHelp } from '@/lib/state/main/slice';
import { MODE } from '@/lib/state/main/types';
import Button from '@/app/components/common/Button';
import {
    MAINSTEMS_HELP_CONTENT,
    RIVER_RUNNER_HELP_CONTENT,
    THelpSection,
} from '@/app/features/Help/consts';
import { getHelpSections } from '@/app/features/Help/utils';
import { useAppDispatch, useAppSelector } from '@/lib/state/hooks';
import { Tabs } from '@/app/components/common/Tabs';

type SectionProps = {
    section: THelpSection;
};

const Section: React.FC<SectionProps> = (props) => {
    const { section } = props;

    return (
        <div>
            <Typography variant="h6" className="mt-2">
                {section.title}
            </Typography>

            {section.items && (
                <ul className="ml-8">
                    {section.items.map((item, index) => (
                        <li
                            key={index}
                            className="list-disc break-words whitespace-normal"
                        >
                            <Typography variant="body-small">{item}</Typography>
                        </li>
                    ))}
                </ul>
            )}

            {section.content && (
                <Typography variant="body-small" className="ml-4">
                    {section.content}
                </Typography>
            )}
        </div>
    );
};

/**
 * This component displays a modal with instructions on how to use the Geoconnex Explorer application.
 * It includes a welcome message, usage instructions, and an option to not show the help modal again.
 * It ties into local storage to remember user choices.
 *
 * @component
 */
export const HelpModal: React.FC = () => {
    const { showHelp, mode } = useAppSelector((s) => s.main);

    const dispatch = useAppDispatch();

    const [showHelpAgain, setShowHelpAgain] = useState(true);

    useEffect(() => {
        const showHelp = localStorage.getItem('showHelp');
        if (!showHelp || showHelp === 'true') {
            dispatch(setShowHelp(true));
            setShowHelpAgain(true);
        } else if (showHelp === 'false') {
            setShowHelpAgain(false);
        }
    }, []);

    const handleDontShowClick = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const { checked } = event.target;
        if (checked) {
            localStorage.setItem('showHelp', 'false');
            setShowHelpAgain(false);
        } else {
            localStorage.setItem('showHelp', 'true');
            setShowHelpAgain(true);
        }
    };

    const handleHelpClose = () => {
        dispatch(setShowHelp(false));
    };

    return (
        <Modal
            title="Geoconnex Explorer"
            open={showHelp}
            handleClose={handleHelpClose}
            action={
                <div className="w-full flex justify-between items-center ml-2">
                    <Button
                        title="Continue to application"
                        onClick={handleHelpClose}
                    >
                        Continue
                    </Button>
                    <span className="flex w-1/2 justify-center items-center">
                        <input
                            type="checkbox"
                            id="show-help-again"
                            name="show-help-again"
                            checked={!showHelpAgain}
                            onChange={(e) => handleDontShowClick(e)}
                            className="ml-auto mr-2 w-5 h-5 "
                        />
                        <label htmlFor="show-help-again">
                            <Typography variant="small">
                                <strong>
                                    <em>Don&apos;t Show Again</em>
                                </strong>
                            </Typography>
                        </label>
                    </span>
                </div>
            }
        >
            <Typography variant="h4" className="mb-2">
                Welcome!
            </Typography>
            <Typography variant="body" className="mb-6">
                This application allows users to explore the data contained
                within the Geoconnex system.
            </Typography>
            <Typography variant="body" className="mb-6">
                Follow the path of a <strong>raindrop</strong> using{' '}
                <strong>River Runner</strong>. Powered by the{' '}
                <a href="https://reference.geoconnex.us/" target="_blank">
                    Geoconnex Reference Service
                </a>
                .
            </Typography>
            <Typography variant="body" className="mb-6">
                Additionally, with the <strong>Mainstems Explorer</strong>,
                users can explore <strong>Mainstem Rivers</strong> in the{' '}
                <strong>contiguous United States</strong> and discover various{' '}
                <strong>datasets</strong> from across the web with a single
                click.
            </Typography>
            <Typography variant="h4" className="mb-2">
                How to Use This Application
            </Typography>

            <Tabs
                defaultTab={
                    mode === MODE.RiverRunner ? 'river-runner' : 'mainstems'
                }
                tabs={[
                    {
                        id: 'river-runner',
                        label: 'River Runner',
                        content: (
                            <>
                                {getHelpSections(RIVER_RUNNER_HELP_CONTENT).map(
                                    (section) => (
                                        <Section
                                            key={`river-runner-${section.title}`}
                                            section={section}
                                        />
                                    )
                                )}
                            </>
                        ),
                    },
                    {
                        id: 'mainstems',
                        label: 'Mainstems',
                        content: (
                            <>
                                {getHelpSections(MAINSTEMS_HELP_CONTENT).map(
                                    (section) => (
                                        <Section
                                            key={`mainstems-${section.title}`}
                                            section={section}
                                        />
                                    )
                                )}
                            </>
                        ),
                    },
                ]}
            />
        </Modal>
    );
};
