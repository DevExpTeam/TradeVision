export const NewsCardSkeleton = () => {
    return (
        <div className="p-4 border-b border-b-white/10 last:border-b-0">
            <div className="flex items-center gap-4 mb-2">
                <span className="animate-pulse bg-white/10 w-30 h-3 rounded-2xl" />
                <span className="animate-pulse bg-white/10 w-20 h-2.5 rounded-2xl" />
            </div>

            <span className="block animate-pulse bg-white/10 w-9/10 h-3.5 rounded-2xl my-4" />
            <span className="block animate-pulse bg-white/10 w-7/10 h-3.5 rounded-2xl my-4" />

            <span className="block animate-pulse bg-white/10 w-9/10 h-3.5 rounded-2xl my-4" />
            <span className="block animate-pulse bg-white/10 w-7/10 h-3.5 rounded-2xl my-4" />
        </div>
    );

    // return (
    //     <div className="p-4 border-b border-b-white/10 last:border-b-0">
    //         <div className="flex items-center gap-4 mb-2">
    //             <Skeleton variant="text" width={120} height={20} sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)' }} />
    //             <Skeleton variant="text" width={80} height={16} sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)' }} />
    //         </div>

    //         <Skeleton variant="text" width="90%" height={24} sx={{ mb: 1, bgcolor: 'rgba(255, 255, 255, 0.1)' }} />
    //         <Skeleton variant="text" width="70%" height={24} sx={{ mb: 1, bgcolor: 'rgba(255, 255, 255, 0.1)' }} />

    //         <Skeleton variant="text" width="90%" height={24} sx={{ mb: 1, bgcolor: 'rgba(255, 255, 255, 0.1)' }} />
    //         <Skeleton variant="text" width="70%" height={24} sx={{ bgcolor: 'rgba(255, 255, 255, 0.1)' }} />
    //     </div>
    // );
};
