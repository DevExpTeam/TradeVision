import { Trade } from '@optionswatch/common';

export default function Topbar({ trade }: { trade: Trade }) {
    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginLeft: '8px',
                marginBottom: '8px'
            }}
        >
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        gap: '16px',
                        alignItems: 'center'
                    }}
                >
                    <span className="text-xl font-bold">{trade.symbol}</span>
                    <span className="text-gray-500">{new Date(trade.ts * 1000).toLocaleDateString()}</span>
                    <span className="text-gray-500">{trade.isOpen ? 'Open' : 'Closed'} Trade</span>
                </div>
            </div>
        </div>
    );
}
