export const CountAdornment = ({ count }) => {
    return (
        <span className="flex items-center justify-center w-6 h-6 bg-lemon rounded-2xl text-[10px] font-medium text-black absolute top-1 -right-1 border-4 border-gray-800">
            {count}
        </span>
    );
};
