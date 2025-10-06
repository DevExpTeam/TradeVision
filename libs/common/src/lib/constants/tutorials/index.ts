export enum TutorialCol {
    CATEGORY = 'category',
    TITLE = 'title',
    DESCRIPTION = 'description',
    VIDEO_URL = 'video_url',
    ID = 'id',
    ORDER = 'order',
    CATEGORY_ORDER = 'category_order'
}

export type TutorialRecord = {
    [TutorialCol.ID]: string;
    [TutorialCol.CATEGORY]: string;
    [TutorialCol.TITLE]: string;
    [TutorialCol.DESCRIPTION]: string;
    [TutorialCol.VIDEO_URL]: string;
    [TutorialCol.ORDER]: number;
    [TutorialCol.CATEGORY_ORDER]: number;
};
