import { addToFavoriteMAtom, tutorialsQAtom } from '@optionswatch/client/atom/tutorials/data';
import { useSession } from '@optionswatch/client/context/SessionProvider';
import { TWCollapsible, TWCollapsibleContent, TWCollapsibleTrigger, Input as TWInput } from '@optionswatch/client/ui';
import { TutorialRecord } from '@optionswatch/common';
import { snakeCaseToTitle } from '@optionswatch/utils';
import DOMPurify from 'dompurify';
import { useAtom } from 'jotai';
import { ChevronDown, Menu, Star, X } from 'lucide-react';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Youtube } from '../../common/youtube';
import { TutorialRow } from './tutorial-row';

function Tutorials() {
    const [{ data: tutorialsData }] = useAtom(tutorialsQAtom);
    const [{ mutate: addToFavorites }] = useAtom(addToFavoriteMAtom);
    const { session } = useSession();
    const router = useRouter();

    const [favoritesTutorialsIds, setFavoritesTutorialsIds] = useState(
        session?.user?.favoriteTutorials?.map(({ id }) => id) ?? []
    );
    const [searchValue, setSearchValue] = useState<string | null>(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const onTutorialClick = useCallback(() => {
        setIsMobileMenuOpen(false);
        setSearchValue(null);
    }, []);

    const onFavoritesChange = useCallback(
        (id: TutorialRecord['id']) => {
            const newIds = [...favoritesTutorialsIds];
            const tutorialIndex = newIds.findIndex((item) => item === id);
            if (tutorialIndex === -1) {
                newIds.push(id);
            } else {
                newIds.splice(tutorialIndex, 1);
            }

            setFavoritesTutorialsIds(newIds);
            addToFavorites({
                id
            });
        },
        [favoritesTutorialsIds]
    );

    const searchResults = useMemo(
        () =>
            searchValue
                ? tutorialsData?.data.filter(
                      ({ title, description }) =>
                          title.toLowerCase().includes(searchValue.toLowerCase()) ||
                          description.toLowerCase().includes(searchValue.toLowerCase())
                  )
                : null,
        [tutorialsData, searchValue]
    );

    const categoriesMap: {
        [key: string]: { title: string; items: Array<TutorialRecord>; categoryOrder: TutorialRecord['category_order'] };
    } = useMemo(() => {
        const categories = {};

        tutorialsData?.data
            ?.sort((a, b) => a.order - b.order)
            .forEach((item) => {
                if (categories[item.category]) {
                    categories[item.category].items.push(item);
                } else {
                    categories[item.category] = {
                        title: snakeCaseToTitle(item.category),
                        items: [item],
                        categoryOrder: item.category_order
                    };
                }
            });

        return categories;
    }, [tutorialsData]);

    const defaultExpandedId = useMemo(() => {
        return Object.keys(categoriesMap).find(
            (key) => !!categoriesMap[key].items.find(({ id }) => id == router.query.id)
        );
    }, [categoriesMap, router.query.id]);

    const selectedTutorial = useMemo(() => {
        const tutorial = tutorialsData?.data.find(({ id }) => id == router.query.id);
        if (!tutorial) {
            return null;
        }
        const isArcade = tutorial?.video_url.includes('arcade');

        if (isArcade) {
            return { ...tutorial, videoId: null, isArcade };
        } else {
            const regexp = /youtu(?:.*\/v\/|.*v\=|\.be\/)([A-Za-z0-9_\-]{11})/;
            return { ...tutorial, videoId: tutorial?.video_url.match(regexp)?.[1], isArcade };
        }
    }, [tutorialsData, router.query.id]);

    useEffect(() => {
        if (!router.query.id && router.isReady && Object.keys(categoriesMap).length > 0) {
            const sortedCategoriesKeys = Object.keys(categoriesMap).sort(
                (a, b) => categoriesMap[a].categoryOrder - categoriesMap[b].categoryOrder
            );

            const firstOrderedItemId =
                { ...categoriesMap }[sortedCategoriesKeys[0]]?.items.sort((a, b) => a.order - b.order)[0].id ?? null;

            if (firstOrderedItemId) {
                router.replace(
                    {
                        query: { ...router.query, id: firstOrderedItemId }
                    },
                    undefined,
                    { shallow: true }
                );
            }
        }
    }, [router.isReady, router.query.id, categoriesMap]);

    return (
        defaultExpandedId && (
            <div
                className="flex flex-row items-start justify-start gap-2 w-full"
                style={{
                    height: `calc(100% - ${!session?.user ? 84 : 56}px)`
                }}
            >
                <div
                    className="w-1/3 min-w-[360px] h-full v-flex bg-gray-900 pb-2 rounded-lg overflow-y-auto max-sm:absolute max-sm:z-10 max-sm:transition-transform max-sm:right-[-100%] max-sm:w-screen! data-open:right-0"
                    data-open={isMobileMenuOpen || undefined}
                >
                    <X
                        className="hidden max-sm:block self-end mr-3 stroke-gray-500 mt-6"
                        onClick={() => {
                            setIsMobileMenuOpen(false);
                        }}
                    />
                    <div className="flex items-center justify-between w-full gap-2">
                        <TWInput
                            type="text"
                            className="px-4 h-11 text-sm"
                            name="search"
                            placeholder="Search"
                            value={searchValue ?? undefined}
                            onChange={({ target: { value } }) => {
                                setSearchValue(value);
                            }}
                            autoComplete="off"
                        />
                    </div>
                    {!!favoritesTutorialsIds.length && !searchResults && session && (
                        <TWCollapsible>
                            <TWCollapsibleTrigger className="group flex justify-between px-4 py-2 cursor-pointer w-full border-b border-gray-800">
                                <span className="flex gap-2 items-center font-semibold">
                                    Favorites
                                    <Star className="w-4 h-4 fill-yellow-400 stroke-yellow-400" />
                                </span>
                                <ChevronDown className="stroke-gray-500 w-5 h-5 group-data-[state=open]:rotate-180 transition-transform duration-200" />
                            </TWCollapsibleTrigger>

                            <TWCollapsibleContent className="data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up pl-6 pr-4.5 py-2 v-flex gap-4 border-b border-gray-800">
                                {tutorialsData?.data
                                    .filter(({ id }) => favoritesTutorialsIds.includes(id))
                                    .map(({ title, ...item }) => {
                                        const inFavorites = favoritesTutorialsIds.includes(item.id);
                                        return (
                                            <TutorialRow
                                                key={item.id}
                                                onClick={onTutorialClick}
                                                inFavorites={inFavorites}
                                                onFavoritesClick={onFavoritesChange}
                                                title={title}
                                                tutorialId={item.id}
                                            />
                                        );
                                    })}
                            </TWCollapsibleContent>
                        </TWCollapsible>
                    )}
                    {searchResults?.map(({ title, category, ...item }) => (
                        <TutorialRow
                            key={item.id}
                            tutorialId={item.id}
                            onClick={onTutorialClick}
                            onFavoritesClick={onFavoritesChange}
                            title={`[${categoriesMap[category].title}] ${title}`}
                        />
                    )) ||
                        Object.keys(categoriesMap)
                            .sort((a, b) => categoriesMap[a].categoryOrder - categoriesMap[b].categoryOrder)
                            .map((category) => {
                                return (
                                    <TWCollapsible key={category}>
                                        <TWCollapsibleTrigger className="bg-gray-900 group flex justify-between px-4 py-2 cursor-pointer w-full font-semibold border-b border-gray-800">
                                            {categoriesMap[category].title}
                                            <ChevronDown className="stroke-gray-500 w-5 h-5 group-data-[state=open]:rotate-180 transition-transform duration-200" />
                                        </TWCollapsibleTrigger>
                                        <TWCollapsibleContent className="data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up pl-6 pr-4.5 py-2 v-flex gap-4 border-b border-gray-800">
                                            {categoriesMap[category].items.map(({ title, ...item }) => {
                                                const inFavorites = favoritesTutorialsIds.includes(item.id);
                                                return (
                                                    <TutorialRow
                                                        key={item.id}
                                                        tutorialId={item.id}
                                                        onClick={onTutorialClick}
                                                        onFavoritesClick={onFavoritesChange}
                                                        inFavorites={inFavorites}
                                                        title={title}
                                                    />
                                                );
                                            })}
                                        </TWCollapsibleContent>
                                    </TWCollapsible>
                                );
                            })}
                </div>
                <div className="v-flex h-full pb-2 bg-gray-900 rounded-lg overflow-y-auto w-full max-sm:bg-gray-800">
                    <div className="v-flex p-4 gap-4 [&_img]:w-full [&_img]:max-w-[1000px]! [&_img]:h-auto [&_img]:m-auto [&_ul]:pl-4!">
                        <span className="text-2xl font-medium flex items-center justify-between gap-3 pr-3 mb-4">
                            {selectedTutorial?.title}{' '}
                            <Menu
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="hidden max-sm:block stroke-gray-500"
                            />
                        </span>
                        {selectedTutorial?.isArcade ? (
                            // Arcade embeded code
                            <div className="relative w-full max-w-[1000px] min-h-[500px] rounded-lg overflow-hidden mx-auto">
                                <iframe
                                    src={selectedTutorial.video_url}
                                    title={selectedTutorial.title}
                                    frameBorder="0"
                                    loading="lazy"
                                    allowFullScreen
                                    allow="clipboard-write"
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        colorScheme: 'light'
                                    }}
                                />
                            </div>
                        ) : (
                            selectedTutorial?.videoId && (
                                <Youtube
                                    className="w-full max-w-[1000px] min-h-[500px] overflow-hidden rounded-lg mx-auto"
                                    videoId={selectedTutorial?.videoId}
                                />
                            )
                        )}
                        {selectedTutorial && (
                            <div
                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selectedTutorial.description) }}
                            />
                        )}
                    </div>
                </div>
            </div>
        )
    );
}

export default Tutorials;
