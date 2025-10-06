import { Youtube } from '@optionswatch/client/components/common/youtube';
import { BrokerOption } from '@optionswatch/common';
import Image from 'next/image';

export default function Instructions({ selected }: { selected: BrokerOption }) {
    return (
        <div className="v-flex p-10 gap-1 w-1/2 bg-[#22252C] overflow-auto text-gray-400 text-sm [&>ol]:list-decimal [&>ol]:list-inside [&>ol]:pl-4">
            <div className="flex items-center w-[170px] h-[40px] mt-1 mb-3">
                <Image
                    src={selected.logoPath}
                    className="w-auto h-auto max-h-full"
                    width={100}
                    height={100}
                    alt={selected.label}
                    title={selected.label}
                />
            </div>
            {!!selected.youtubeVideoId && (
                <Youtube
                    className="w-full h-auto min-h-[300px] my-4 rounded-lg overflow-hidden"
                    videoId={selected.youtubeVideoId}
                />
            )}
            <span className="font-medium text-sm text-white">To import data, follow these steps:</span>
            {selected.instructions}
        </div>
    );
}
