import RightArrow from '@/app/assets/icons/RightArrow';
import React, { useEffect, useState } from 'react';
import { Typography } from '@/app/components/common/Typography';

type Props = {
    title: React.ReactNode;
    className?: string;
    buttonClassname?: string;
    open?: boolean;
    children: React.ReactNode;
    action?: React.ReactNode;
};

/**
 * Renders a collapsible section with a title that can be toggled open or closed.
 * It supports an initial open state and handles state changes to show or hide the content.
 *
 * Props:
 * - title: string - The title of the collapsible section.
 * - open?: boolean - Optional boolean to set the initial open state (default is false) and
 *  programmatically close/open the collapsible.
 * - children: React.ReactNode - The content to be rendered within the collapsible section.
 *
 * @component
 */
const Collapsible: React.FC<Props> = (props) => {
    const {
        title,
        className = '',
        buttonClassname = '',
        open = false,
        action,
    } = props;

    const [isOpen, setIsOpen] = useState(open);

    useEffect(() => {
        setIsOpen(open);
    }, [open]);

    const toggleCollapse = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div className={`bg-primary text-black ${className}`}>
            <div className="flex flex-row w-full">
                <button
                    title={`${isOpen ? 'Hide' : 'Show'} ${typeof title === 'string' ? title : ''}`}
                    className={`sticky top-0 w-full flex-grow-0 h-fit
                        flex justify-between items-center p-4 bg-primary-opaque 
                         ${isOpen ? 'border-b' : 'border-t'} border-gray-300
                        hover:bg-primary-opaque-hover focus:bg-primary-opaque-hover
                        transition-all
                        z-[2] ${buttonClassname}`}
                    onClick={toggleCollapse}
                >
                    {typeof title === 'string' ? (
                        <Typography
                            variant="h3"
                            as="h2"
                            className="flex-grow-0 text-left"
                        >
                            {title}
                        </Typography>
                    ) : (
                        title
                    )}
                    <span
                        data-testid="arrow-icon-wrapper"
                        className={`transform ml-auto ${
                            isOpen ? '-rotate-90' : 'rotate-90'
                        }`}
                    >
                        <RightArrow className="w-6 h-auto text-black hover:scale-110 transition-transform" />
                    </span>
                </button>
                {action && (
                    <>
                        <div className="w-0.5 self-stretch flex-grow bg-gray-300 mx-1 my-2" />
                        <div className="flex flex-row justify-center items-center">
                            {action}
                        </div>
                    </>
                )}
            </div>
            <div
                data-testid="collapsible-content"
                className={`overflow-hidden ${isOpen ? 'block' : 'hidden'}`}
            >
                {props.children}
            </div>
        </div>
    );
};

export default Collapsible;
