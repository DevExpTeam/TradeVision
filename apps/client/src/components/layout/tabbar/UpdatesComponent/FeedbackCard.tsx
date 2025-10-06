import { Lightbulb } from 'lucide-react';
import Link from 'next/link';

export const FeedbackCard = ({ onClick }: { onClick: () => void }) => {
    return (
        <Link onClick={onClick} href={{ pathname: '/help', query: { tab: 'feedback' } }}>
            <div className="rounded-xl w-full bg-gray-700/50 border border-gray-700 flex p-3 relative items-center gap-2">
                <div className="w-10 h-10 flex items-center justify-center">
                    <Lightbulb className="w-7 h-7 stroke-yellow-400" />
                </div>
                <div className="v-flex gap-1">
                    <span className="font-semibold text-sm">Feedback & Product roadmap</span>
                    <span className="text-sm text-gray-500 w-[260px]">Tell us your ideas & see what’s next 🔥</span>
                </div>
            </div>
        </Link>
    );
};
