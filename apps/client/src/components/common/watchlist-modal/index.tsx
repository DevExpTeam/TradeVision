import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { arrayMove } from '@dnd-kit/sortable';
import { DragEndEvent } from '@dnd-kit/core';

import {
    addWatchlistItemMAtom,
    allWatchlistsQAtom,
    bulkUpdateWatchlistMAtom,
    createWatchlistMAtom,
    updateWatchlistMAtom,
    watchlistMessagesAtom,
    watchlistMessagesEAtom
} from '@optionswatch/client/atom/watchlist';
import { EditWatchlistId, Watchlist, Step, watchlistDefaultSort, WatchlistSort } from '@optionswatch/common';

import { DeleteModal } from './DeleteModal';
import { List } from './List';
import { Edit } from './Edit';
import { getAddWatchlistItemsToastMessage, getNewWatchlistColor } from '@optionswatch/client/utils/watchlist';
import { useWatchlists } from '@optionswatch/client/hooks/useWatchlists';
import { Toaster, TWModal, useToast } from '../../../ui';
import { TWModalContent } from '../../../ui/modal';

interface IProps {
    onClose: () => void;
    defaultEditWatchlistId?: EditWatchlistId;
    resetDefaultWatchlistId?: () => void;
}

export const WatchlistModal: FC<IProps> = ({ onClose, defaultEditWatchlistId, resetDefaultWatchlistId }) => {
    const { data: watchLists } = useAtomValue(allWatchlistsQAtom);
    const [{ mutateAsync: bulkUpdateItems }] = useAtom(bulkUpdateWatchlistMAtom);
    const [{ mutateAsync: updateWatchlistMutation }] = useAtom(updateWatchlistMAtom);

    const [{ mutateAsync: createNewWatchlist, error: watchlistCreateError }] = useAtom(createWatchlistMAtom);
    const [{ mutate: addItems, isPending }] = useAtom(addWatchlistItemMAtom);

    const { toast } = useToast();

    // state
    const { ableToCreateWatchlist, userWatchlists } = useWatchlists();

    const [sortableWatchlistCopy, setSortableWatchlistCopy] = useState<Array<Watchlist> | null>(
        userWatchlists ? [...userWatchlists] : null
    );

    const [editWatchlistId, setEditWatchlistId] = useState<EditWatchlistId>(
        ableToCreateWatchlist ? defaultEditWatchlistId : undefined
    );

    const newWatchlistColor = useMemo(
        () => getNewWatchlistColor(userWatchlists || []),
        [userWatchlists, getNewWatchlistColor]
    );

    const [deleteWatchlist, setDeleteWatchlist] = useState<Pick<Watchlist, 'id' | 'name'> | null>(null);
    const [editWatchlistName, setEditWatchlistName] = useState('');
    const [currentStep, setCurrentStep] = useState<Step>(1);

    const newWatchlistInputRef = useRef<HTMLInputElement | null>(null);

    // effects
    useEffect(() => {
        if (defaultEditWatchlistId) {
            setEditWatchlistId(defaultEditWatchlistId);
            setEditWatchlistName(watchLists?.find(({ id }) => id === defaultEditWatchlistId)?.name || '');
        }
        resetDefaultWatchlistId?.();
    }, []);

    useEffect(() => {
        setCurrentStep(!editWatchlistId && !isPending ? 1 : 2);
    }, [editWatchlistId, setCurrentStep, isPending]);

    // remove temp watchlist item from list if we have error during creating watchlist
    useEffect(() => {
        if (watchlistCreateError) {
            setSortableWatchlistCopy((prev) => {
                const watchlistCopy = [...(prev || [])];
                const tempItemIndex = watchlistCopy.findIndex(({ id }) => id === 'temp');
                if (tempItemIndex !== -1) {
                    watchlistCopy.splice(tempItemIndex, 1);
                }

                return watchlistCopy;
            });
        }
    }, [watchlistCreateError]);

    useEffect(() => {
        if (userWatchlists) {
            setSortableWatchlistCopy([...userWatchlists]);
        }
    }, [userWatchlists]);

    // handle case when "create" input losing focus during the switching between modals
    useEffect(() => {
        if (
            newWatchlistInputRef.current &&
            editWatchlistId === 'new' &&
            document.activeElement !== newWatchlistInputRef.current
        ) {
            newWatchlistInputRef.current.focus();
        }
    }, [newWatchlistInputRef.current, editWatchlistId]);

    useEffect(() => {
        if (editWatchlistId === 'new' && !ableToCreateWatchlist) {
            setEditWatchlistId(undefined);
        }
    }, [editWatchlistId, ableToCreateWatchlist]);

    // handlers
    const onEditClick = useCallback((id: typeof editWatchlistId, name?: typeof editWatchlistName) => {
        setEditWatchlistId(id);
        if (name) {
            setEditWatchlistName(name);
        }
    }, []);

    const onChangeEditWatchlistName = useCallback((name: string) => {
        setEditWatchlistName(name);
    }, []);

    const updateWatchlist = useCallback(
        async (field: 'name' | 'sort', value: string | WatchlistSort) => {
            if (!watchLists) {
                return;
            }
            const currentWatchlist = watchLists.find(({ id }) => id === editWatchlistId);
            if (!currentWatchlist) {
                return;
            }
            const updatedWatchlist = { ...currentWatchlist, [field]: value };
            updateWatchlistMutation(updatedWatchlist);
        },
        [watchLists, editWatchlistId, updateWatchlistMutation]
    );

    const updateWatchlistName = useCallback(
        async (name?: string) => {
            const updateName = name || editWatchlistName;
            if (!updateName || !editWatchlistId || !watchLists) {
                return;
            }
            const currentWatchlist = watchLists?.find(({ id }) => id === editWatchlistId);
            if (currentWatchlist?.name === updateName) {
                return;
            }

            updateWatchlist('name', updateName);
        },
        [watchLists, editWatchlistName, editWatchlistId]
    );

    const updateWatchlistSort = useCallback(
        async (sort: WatchlistSort) => {
            updateWatchlist('sort', sort);
        },
        [updateWatchlist]
    );

    const onCreateNewWatchlist = useCallback((newWatchlist: Watchlist) => {
        setEditWatchlistId(newWatchlist.id);
        setEditWatchlistName(newWatchlist.name);
    }, []);

    const createWatchlist = useCallback(
        async (name?: string): Promise<Watchlist | undefined> => {
            if (!editWatchlistName && !name) {
                return;
            }

            const watchlistData = { name: name || editWatchlistName, color: newWatchlistColor };

            setSortableWatchlistCopy((prev) => {
                const watchlistCopy = [...(prev || [])];
                return [
                    ...watchlistCopy,
                    {
                        ...watchlistData,
                        id: 'temp',
                        isPublic: false,
                        order: watchlistCopy.length,
                        sort: watchlistDefaultSort
                    }
                ];
            });
            const res = await createNewWatchlist(watchlistData);

            if (res.data) {
                onCreateNewWatchlist(res.data);

                return res.data;
            }
        },
        [editWatchlistName, newWatchlistColor]
    );

    const onDragEndHandle = useCallback(
        (e: DragEndEvent) => {
            const { active, over } = e;
            if (!sortableWatchlistCopy) return;
            if (active.id !== over?.id) {
                const oldIndex = sortableWatchlistCopy.findIndex((c) => c.id === active.id);
                const newIndex = sortableWatchlistCopy.findIndex((c) => c.id === over?.id);
                const newSet = arrayMove(sortableWatchlistCopy, oldIndex, newIndex);
                bulkUpdateItems(newSet);
                setSortableWatchlistCopy(newSet);
            }
        },
        [sortableWatchlistCopy, arrayMove, bulkUpdateItems]
    );

    const reset = useCallback(() => {
        setEditWatchlistId(undefined);
        setEditWatchlistName('');
    }, [setEditWatchlistId, setEditWatchlistName]);

    const onSave = useCallback(
        async (tickerList: string, currentTickerList: string | undefined) => {
            if (!!editWatchlistId && editWatchlistId !== 'new') {
                await updateWatchlistName();

                if (tickerList && tickerList !== currentTickerList) {
                    await addItems({
                        id: editWatchlistId,
                        tickerString: tickerList,
                        onSuccess: (resData) =>
                            resData &&
                            toast({
                                title: '',
                                description: getAddWatchlistItemsToastMessage(resData)
                            })
                    });
                }
            } else {
                const newWatchlist = await createWatchlist();
                if (newWatchlist?.id) {
                    if (tickerList) {
                        await addItems({
                            id: newWatchlist.id,
                            tickerString: tickerList,
                            onSuccess: (resData) =>
                                resData &&
                                toast({
                                    title: '',
                                    description: getAddWatchlistItemsToastMessage(resData)
                                })
                        });
                    } else {
                        onCreateNewWatchlist(newWatchlist);
                    }
                }
            }
        },
        [editWatchlistId, editWatchlistName, updateWatchlistName, addItems, onCreateNewWatchlist]
    );

    return (
        <>
            <TWModal open onOpenChange={onClose}>
                <TWModalContent className="w-[500px] top-[45%] gap-6" useMobileFullscreen>
                    <div>
                        <h2 className="text-2xl font-bold">
                            {currentStep === 1
                                ? 'Watchlists'
                                : `${editWatchlistId === 'new' ? 'Create' : 'Edit'} watchlist`}
                        </h2>
                        <p className="text-sm text-palette-gray-500">
                            {currentStep === 1 ? (
                                <>
                                    {`Create, reorder and delete watchlists. `}
                                    <a
                                        href="https://youtu.be/GdGuDlDF2Ww"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-palette-white !underline"
                                    >
                                        Watch tutorial
                                    </a>
                                </>
                            ) : editWatchlistId === 'new' ? (
                                'Create a watchlist and add tickers to it.'
                            ) : (
                                'Rename watchlist and manage tickers list.'
                            )}
                        </p>
                    </div>
                    <div>
                        {currentStep === 1 && (
                            <List
                                onEditClick={onEditClick}
                                ableToCreateWatchlist={ableToCreateWatchlist}
                                onDragEndHandle={onDragEndHandle}
                                sortableWatchlistCopy={sortableWatchlistCopy}
                                setDeleteWatchlist={setDeleteWatchlist}
                                userWatchlists={userWatchlists}
                            />
                        )}
                        {currentStep === 2 && (
                            <Edit
                                onBack={reset}
                                editWatchlistName={editWatchlistName}
                                onChangeEditWatchlistName={onChangeEditWatchlistName}
                                editWatchlistId={editWatchlistId}
                                sortableWatchlistCopy={sortableWatchlistCopy}
                                onSave={onSave}
                                newWatchlistColor={newWatchlistColor}
                                updateWatchlistName={updateWatchlistName}
                                updateWatchlistSort={updateWatchlistSort}
                                createWatchlist={createWatchlist}
                            />
                        )}
                    </div>
                </TWModalContent>
            </TWModal>
            {deleteWatchlist && <DeleteModal onClose={() => setDeleteWatchlist(null)} {...deleteWatchlist} />}
            <Toaster />
        </>
    );
};
