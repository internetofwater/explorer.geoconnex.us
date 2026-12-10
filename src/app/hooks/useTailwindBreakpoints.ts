import { useEffect, useState } from 'react';

export enum Breakpoint {
    Sm = 'sm',
    Md = 'md',
    Lg = 'lg',
    Xl = 'xl',
    Xxl = '2xl',
}

const BREAKPOINTS = {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
};

const getBreakpoint = (width: number): Breakpoint | null => {
    if (width >= BREAKPOINTS['2xl']) {
        return Breakpoint.Xxl;
    }

    if (width >= BREAKPOINTS.xl) {
        return Breakpoint.Xl;
    }

    if (width >= BREAKPOINTS.lg) {
        return Breakpoint.Lg;
    }

    if (width >= BREAKPOINTS.md) {
        return Breakpoint.Md;
    }

    if (width >= BREAKPOINTS.sm) {
        return Breakpoint.Sm;
    }

    return null;
};

export const useTailwindBreakpoint = () => {
    const [breakpoint, setBreakpoint] = useState<Breakpoint | null>(() =>
        typeof window !== 'undefined' ? getBreakpoint(window.innerWidth) : null
    );

    useEffect(() => {
        const update = () => {
            setBreakpoint(getBreakpoint(window.innerWidth));
        };

        update();
        window.addEventListener('resize', update);

        return () => {
            window.removeEventListener('resize', update);
        };
    }, []);

    return {
        breakpoint,
        isMobile: breakpoint === null,
        isSm: breakpoint === Breakpoint.Sm,
        isMd: breakpoint === Breakpoint.Md,
        isLg: breakpoint === Breakpoint.Lg,
        isXl: breakpoint === Breakpoint.Xl,
        isXxl: breakpoint === Breakpoint.Xxl,
        isMdUp:
            breakpoint === Breakpoint.Md ||
            breakpoint === Breakpoint.Lg ||
            breakpoint === Breakpoint.Xl ||
            breakpoint === Breakpoint.Xxl,
        isLgUp:
            breakpoint === Breakpoint.Lg ||
            breakpoint === Breakpoint.Xl ||
            breakpoint === Breakpoint.Xxl,
    };
};
