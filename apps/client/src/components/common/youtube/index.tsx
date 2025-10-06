import { useEffect, useState } from 'react';
import YouTube from 'react-youtube';
import { cn } from '@optionswatch/client/utils/cn';
import { TvMinimalPlay } from 'lucide-react';

export const Youtube = ({ videoId, className }: { videoId: string; className?: string }) => {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setReady(false);
    }, [videoId]);

    return (
        <div
            className={cn(
                'flex-none w-[420px] h-[214px] max-md:w-full max-md:h-auto youtube-wrapper', // can probably remove 'youtube-wrapper'
                !ready && 'relative',
                className
            )}
        >
            {!ready && (
                <span className="absolute top-0 left-0 w-full h-full bg-gray-800">
                    <span className="animate-pulse bg-gray-600/70 w-full h-full flex items-center justify-center">
                        <TvMinimalPlay className="w-8 h-8" />
                    </span>
                </span>
            )}
            <YouTube
                className="h-full"
                videoId={videoId}
                onReady={() => setReady(true)}
                opts={{ height: '100%', width: '100%' }}
            />
        </div>
    );
};
