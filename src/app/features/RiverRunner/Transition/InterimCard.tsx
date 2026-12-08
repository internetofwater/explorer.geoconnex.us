import { Spinner } from '@/app/assets/Spinner';
import Card from '@/app/components/common/Card';
import { Typography } from '@/app/components/common/Typography';
import { TStatusType } from '@/lib/state/river-runner/types';

type Props = {
    status: TStatusType;
};

export const InterimCard: React.FC<Props> = (props) => {
    const { status } = props;

    const getMessage = (status: TStatusType) => {
        if (status === 'unitialized') {
            return 'Checking necessary assets...';
        }

        if (status === 'calculating') {
            return 'Determining route...';
        }

        return 'Beginning River Run...';
    };

    return (
        <Card className="m-auto">
            <div className="flex flex-col items-center gap-8">
                <Spinner />
                <Typography variant="body">{getMessage(status)}</Typography>
            </div>
        </Card>
    );
};
