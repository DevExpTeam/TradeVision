import { useSession } from '@optionswatch/client/context/SessionProvider';
import { ClientRoutes } from '@optionswatch/common';
import { Star } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';

export function TutorialRow({
    onClick,
    tutorialId,
    inFavorites,
    title,
    onFavoritesClick
}: {
    onClick: () => void;
    tutorialId: string;
    inFavorites?: boolean;
    title: string;
    onFavoritesClick: (id: string) => void;
}) {
    const router = useRouter();
    const { session } = useSession();

    return (
        <Link
            href={`${ClientRoutes.HELP}/?tab=tutorials&id=${tutorialId}`}
            onClick={onClick}
            className="group flex justify-between"
            data-selected={tutorialId == router.query.id || undefined}
        >
            <span className="text-sm group-data-selected:font-semibold group-data-selected:text-white text-gray-500">
                {title}
            </span>
            {session && (
                <Star
                    className="w-4 h-4  data-[favorite=true]:fill-yellow-400 data-[favorite=true]:stroke-yellow-400 not-data-favorite:hidden"
                    data-favorite={inFavorites}
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        onFavoritesClick(tutorialId);
                    }}
                />
            )}
        </Link>
    );
}
