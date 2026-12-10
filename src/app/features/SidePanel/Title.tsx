import Image from 'next/image';
import { Typography } from '@/app/components/common/Typography';
import { MODE, TMode } from '@/lib/state/main/types';

type Props = {
    mode: TMode;
};

export const Title: React.FC<Props> = (props) => {
    const { mode } = props;

    return (
        <div
            className="
        flex items-center gap-3
        min-h-[60px]
        lg:h-16
      "
        >
            <a
                href="https://internetofwater.org/"
                aria-label="Link to Internet of Water site"
                target="_blank"
            >
                <Image
                    src="/IoWCoalitionLogoMark.png"
                    alt="Internet of Water Logo"
                    width={35}
                    height={50}
                    className="shrink-0"
                />
            </a>

            <div className="flex flex-col leading-tight">
                <Typography
                    variant="h3"
                    as="h1"
                    className="
          "
                >
                    Geoconnex Explorer
                </Typography>

                <Typography
                    variant="h4"
                    as="h2"
                    className="
            !text-[--text-secondary-color]
          "
                >
                    {mode === MODE.RiverRunner
                        ? 'Reference Runner'
                        : 'Mainstems'}
                </Typography>
            </div>
        </div>
    );
};
