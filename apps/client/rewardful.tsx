import Script from 'next/script';


const RewardFullScript = () => {

    const rewardfullId = process.env.NEXT_PUBLIC_REWARDFULL_ID;


    return (
        <>
            <Script
                id="rewardful-init"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `
                        (function(w, r) {
                          w._rwq = r;
                          w[r] = w[r] || function() {
                            (w[r].q = w[r].q || []).push(arguments);
                          }
                        })(window, 'rewardful');
                    `
                }}
            />
            <Script
                strategy="afterInteractive"
                src={`https://r.wdfl.co/rw.js`}
                data-rewardful={rewardfullId}
            />
        </>
    );
};

export default RewardFullScript;
