import { PropsWithChildren } from 'react';

type Props = {
    isAriaHidden?: boolean;
};

export const VisuallyHidden: React.FC<PropsWithChildren<Props>> = ({
    children,
    isAriaHidden = false,
}) => (
    <div className="h-0 w-0 overflow-hidden" aria-hidden={isAriaHidden} inert>
        {children}
    </div>
);
