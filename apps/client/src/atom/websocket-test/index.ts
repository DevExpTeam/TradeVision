import { Atom, Getter, atom } from 'jotai';
import { withAtomEffect } from 'jotai-effect';
import { AtomWithQueryOptions, AtomWithQueryResult, atomWithQuery } from 'jotai-tanstack-query';
import { atomFamily } from 'jotai/utils';
import { authSessionTokenAtom } from '../global';
import { Channel, FetchChannel } from './channel';
import {
    EventMessageResponse,
    Message,
    MessageType,
    Status,
    UnwrappedEventMessageResponse,
    UnwrappedFetchMessageResponse
} from './message';
import { localTickerAtom } from '../visualizer';

/**
 *   Will return false if the window is not focused for more than 25 seconds
 */
const windowIsMostlyFocusedAtom = atom<boolean>(true);
windowIsMostlyFocusedAtom.onMount = (set) => {
    let timeout: NodeJS.Timeout | null = null;
    const handler = () => {
        if (timeout) {
            clearTimeout(timeout);
            timeout = null;
        }
        const isVisible = document.visibilityState === 'visible';
        if (isVisible) {
            set(isVisible);
        } else {
            timeout = setTimeout(() => set(isVisible), 25_000);
        }
    };
    document.addEventListener('visibilitychange', handler);
    return () => {
        document.removeEventListener('visibilitychange', handler);
    };
};

function subscriptionEquals<T extends Channel | FetchChannel>(
    [ch1, ev1]: [T, string | string[]],
    [ch2, ev2]: [T, string | string[]]
) {
    if (ch1 !== ch2) return false;
    if (Array.isArray(ev1) && Array.isArray(ev2)) {
        return ev1.length === ev2.length && ev1.every((v, i) => v === ev2[i]);
    } else {
        return ev1 === ev2;
    }
}

export const subscriptionFamily = atomFamily(
    ([channel, event]: [Channel, string | string[]]) =>
        withAtomEffect(atom<EventMessageResponse<any>>(), (get, set) => {
            const ws = get(webSocketAtom);
            if (!ws) return;

            const handleMessage = (e: MessageEvent<string>) => {
                if (!e.data) return;
                const data = JSON.parse(e.data) as Message;
                if (data.type !== MessageType.Event) return;
                if (!subscriptionEquals([channel, event], [data.ch, data.ev])) return;
                set(subscriptionFamily([channel, event]), data.res);
            };

            ws.addEventListener('message', handleMessage);
            ws.send(JSON.stringify({ type: MessageType.Subscribe, ch: channel, ev: event }));

            return () => {
                ws.removeEventListener('message', handleMessage);
                ws.send(JSON.stringify({ type: MessageType.Unsubscribe, ch: channel, ev: event }));

                // skip garbage collection if this is for the current ticker
                if (channel == Channel.StockBars && get(localTickerAtom) == event) {
                    return;
                }
                subscriptionFamily.remove([channel, event]);
            };
        }),
    (a, b) => {
        if (a[0] !== b[0]) return false;
        if (Array.isArray(a[1]) && Array.isArray(b[1])) {
            return a[1].length === b[1].length && a[1].every((v, i) => v === b[1][i]);
        } else {
            return a[1] === b[1];
        }
    }
);

const _effectTrigger = atom(false);
const webSocketAtom = withAtomEffect(atom<WebSocket | null>(), (get, set) => {
    get(_effectTrigger);
    const authToken = get(authSessionTokenAtom);
    if (!authToken || !get(windowIsMostlyFocusedAtom)) return;

    // for development if you want to connect to the websocket without auth
    const token = process.env.NEXT_PUBLIC_ADMIN_AUTH_TOKEN ?? authToken;

    const ws = new WebSocket(process.env.NEXT_PUBLIC_REALTIME_URL!);

    let dnr = false;

    const handleAuthMessage = (e: MessageEvent<string>) => {
        if (!e.data) return;
        if (e.data == 'DNR') {
            // do not reconnect
            dnr = true;
            ws.close();
            return;
        }
        const message = JSON.parse(e.data) as Message;
        if (message.type !== MessageType.Status) return;
        if (message.req !== MessageType.Auth) return;

        ws.removeEventListener('message', handleAuthMessage);
        if (message.status === Status.OK) {
            set(webSocketAtom, ws);
        } else {
            ws.close();
        }
    };
    const handleOpen = () => {
        ws.addEventListener('message', handleAuthMessage);
        ws.send(JSON.stringify({ type: MessageType.Auth, token }));
    };
    const handleClose = () => {
        if (!dnr && get(authSessionTokenAtom) && get(windowIsMostlyFocusedAtom)) {
            setTimeout(() => set.recurse(_effectTrigger, !get(_effectTrigger)), 5000);
        }
        set(webSocketAtom, null);
    };

    ws.addEventListener('open', handleOpen);
    ws.addEventListener('close', handleClose);

    // ping/pong handler
    ws.addEventListener('message', (msg: MessageEvent<string>) => {
        if (msg.data !== '') return;
        ws.send('');
    });

    return () => {
        const ws = get(webSocketAtom);
        if (ws) {
            ws.removeEventListener('open', handleOpen);
            ws.removeEventListener('close', handleClose);
            ws.removeEventListener('message', handleAuthMessage);
            ws.close();
        }
        // set to undefined if this was not caused by a websocket issue so realtime atom is not disabled
        set(webSocketAtom, !get(authSessionTokenAtom) || !get(windowIsMostlyFocusedAtom) ? undefined : null);
    };
});

const _useRealtimeAtom = atom<boolean>(true);
export const useRealtimeAtom = atom(
    (get) => {
        return get(webSocketAtom) === null ? false : get(_useRealtimeAtom);
    },
    (get, set, update: boolean) => {
        set(_useRealtimeAtom, update);
    }
);

interface SubscriptionOptionsBase<T extends Channel | FetchChannel> {
    channel: T;
    event: string | string[];
}

interface SubscriptionOptions<T extends Channel, K> extends SubscriptionOptionsBase<T> {
    enabled: boolean;
    postProcess: (get: Getter, data: UnwrappedEventMessageResponse<T>) => K | undefined;
}

export function atomWithWebSocket<T extends Channel, K>(
    eventOptions: (get: Getter) => SubscriptionOptions<T, K>,
    fallbackAtom?: Atom<K | undefined>
) {
    const optionsAtom = atom((get) => eventOptions(get));
    return atom((get) => {
        const options = get(optionsAtom);
        const ws = get(webSocketAtom);

        if (ws === null || !options.enabled) {
            if (!fallbackAtom) return null;
            return get(fallbackAtom);
        }

        const data = get(subscriptionFamily([options.channel, options.event]));

        if (data === Status.ERROR) {
            if (!fallbackAtom) return null;
            return get(fallbackAtom);
        }
        if (data === undefined) {
            return undefined;
        }
        return options.postProcess(get, data as UnwrappedEventMessageResponse<T>);
    });
}

interface QuerySubscriptionOptions<T extends FetchChannel, K>
    extends SubscriptionOptionsBase<T>,
        Omit<AtomWithQueryOptions<K | undefined>, 'queryKey' | 'queryFn'> {
    queryKey: readonly unknown[];
    postProcess: (get: Getter, data: UnwrappedFetchMessageResponse<T>) => K | undefined;
    event: string[];
}

export function atomWithWebSocketQuery<T extends FetchChannel, K>(
    eventOptions: (get: Getter) => QuerySubscriptionOptions<T, K>,
    fallbackAtom?: Atom<AtomWithQueryResult<K>>
) {
    const queryAtom = atomWithQuery<K | undefined>((get) => {
        const query = eventOptions(get);

        return {
            ...query,
            queryKey: query.queryKey,
            queryFn: async () => {
                // if get(webSocketAtom) isn't inside the query fn, ws mounts twice?
                const ws = get(webSocketAtom);
                return await new Promise((resolve, reject) => {
                    // const start = performance.now();
                    const handler = (e: MessageEvent<string>) => {
                        if (!e.data) return;
                        const data = JSON.parse(e.data) as Message;
                        if (data.type !== MessageType.Fetch) return;
                        if (!subscriptionEquals([query.channel, query.event], [data.ch, data.ev])) return;

                        ws!.removeEventListener('message', handler);
                        data.res === Status.ERROR
                            ? reject(undefined)
                            : resolve(query.postProcess(get, data.res as UnwrappedFetchMessageResponse<T>));
                        // console.log(query.event, 'took ', performance.now() - start, 'ms');
                    };
                    ws!.addEventListener('message', handler);
                    ws!.send(
                        JSON.stringify({
                            type: MessageType.Fetch,
                            ch: query.channel,
                            ev: query.event
                        })
                    );
                });
            },
            enabled: query.enabled && !!get(webSocketAtom)
        };
    });

    return atom((get) => {
        const realtime = get(useRealtimeAtom);
        if (!realtime && fallbackAtom) return get(fallbackAtom);
        const query = get(queryAtom);
        if (query.isError && fallbackAtom) return get(fallbackAtom);
        return query;
    });
}
