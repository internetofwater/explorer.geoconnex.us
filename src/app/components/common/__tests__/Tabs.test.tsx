import { fireEvent, render, screen } from '@testing-library/react';

import { Tabs, TTab } from '@/app/components/common/Tabs';

import { getTestTypeLabel, TestType } from '@/app/utils/__tests__/getTestType';

const TYPE = TestType.CommonComponents;

const LABEL = getTestTypeLabel(TYPE);

type TabId = 'one' | 'two' | 'three';

const tabs: TTab<TabId>[] = [
    {
        id: 'one',
        label: 'Tab One',
        content: <div>Content One</div>,
    },
    {
        id: 'two',
        label: 'Tab Two',
        content: <div>Content Two</div>,
    },
    {
        id: 'three',
        label: 'Tab Three',
        content: <div>Content Three</div>,
        disabled: true,
    },
];

describe(`${LABEL}: Tabs`, () => {
    test('renders all tab labels', () => {
        render(<Tabs tabs={tabs} />);

        expect(screen.getByText('Tab One')).toBeInTheDocument();
        expect(screen.getByText('Tab Two')).toBeInTheDocument();
        expect(screen.getByText('Tab Three')).toBeInTheDocument();
    });

    test('renders the first tab content by default', () => {
        render(<Tabs tabs={tabs} />);

        expect(screen.getByText('Content One')).toBeInTheDocument();
        expect(screen.queryByText('Content Two')).not.toBeInTheDocument();
    });

    test('renders the specified default tab', () => {
        render(<Tabs tabs={tabs} defaultTab="two" />);

        expect(screen.getByText('Content Two')).toBeInTheDocument();
        expect(screen.queryByText('Content One')).not.toBeInTheDocument();
    });

    test('switches content when clicking a tab', () => {
        render(<Tabs tabs={tabs} />);

        fireEvent.click(screen.getByText('Tab Two'));

        expect(screen.getByText('Content Two')).toBeInTheDocument();
        expect(screen.queryByText('Content One')).not.toBeInTheDocument();
    });

    test('calls onTabChange when a tab is clicked', () => {
        const onTabChange = jest.fn();

        render(<Tabs tabs={tabs} onTabChange={onTabChange} />);

        fireEvent.click(screen.getByText('Tab Two'));

        expect(onTabChange).toHaveBeenCalledTimes(1);
        expect(onTabChange).toHaveBeenCalledWith('two');
    });

    test('does not switch to a disabled tab', () => {
        render(<Tabs tabs={tabs} />);

        fireEvent.click(screen.getByText('Tab Three'));

        expect(screen.getByText('Content One')).toBeInTheDocument();
        expect(screen.queryByText('Content Three')).not.toBeInTheDocument();
    });

    test('applies active tab styling', () => {
        render(<Tabs tabs={tabs} />);

        const activeTab = screen.getByText('Tab One');
        const inactiveTab = screen.getByText('Tab Two');

        expect(activeTab).toHaveClass('border-blue-500');
        expect(inactiveTab).toHaveClass('border-transparent');

        fireEvent.click(inactiveTab);

        expect(inactiveTab).toHaveClass('border-blue-500');
    });

    test('supports controlled mode', () => {
        render(<Tabs tabs={tabs} activeTab="two" />);

        expect(screen.getByText('Content Two')).toBeInTheDocument();
        expect(screen.queryByText('Content One')).not.toBeInTheDocument();
    });
});
