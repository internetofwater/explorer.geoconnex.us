import { ReactNode, useState } from 'react';

export interface TTab<T extends string = string> {
    id: T;
    label: ReactNode;
    content: ReactNode;
    disabled?: boolean;
}

type Props<T extends string = string> = {
    tabs: TTab<T>[];
    defaultTab?: T;
    activeTab?: T;
    onTabChange?: (tab: T) => void;
    className?: string;
};

export const Tabs = <T extends string = string>(props: Props<T>) => {
    const { tabs, defaultTab, activeTab, onTabChange, className = '' } = props;

    const [internalTab, setInternalTab] = useState<T>(
        defaultTab ?? tabs[0]?.id
    );

    const selectedTab = activeTab ?? internalTab;

    const handleTabChange = (tab: T) => {
        if (activeTab === undefined) {
            setInternalTab(tab);
        }

        onTabChange?.(tab);
    };

    return (
        <div className={className}>
            <div className="border-b border-gray-200">
                <div className="flex gap-4">
                    {tabs.map((tab) => {
                        const isActive = selectedTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                type="button"
                                disabled={tab.disabled}
                                onClick={() => handleTabChange(tab.id)}
                                className={[
                                    'border-b-2 px-4 py-2 text-sm font-medium transition-colors',
                                    isActive
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-900',
                                    tab.disabled
                                        ? 'cursor-not-allowed opacity-50'
                                        : '',
                                ].join(' ')}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="pt-4">
                {tabs.find((tab) => tab.id === selectedTab)?.content}
            </div>
        </div>
    );
};
