import { Guide } from '@/app/features/RiverRunner/Guide/Desktop';
import Transition from '@/app/features/RiverRunner/Transition';
import MiniMap from '@/app/features/RiverRunner/MiniMap';

type Props = {
    accessToken: string;
};

const RiverRunner: React.FC<Props> = (props) => {
    const { accessToken } = props;

    return (
        <>
            <Guide />
            <Transition accessToken={accessToken} />
            <MiniMap accessToken={accessToken} />
        </>
    );
};

export default RiverRunner;
