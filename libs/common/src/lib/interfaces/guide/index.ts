interface Answer {
    id: string;
    value: string;
}

interface Faq {
    id: string;
    question: string;
    answers?: Array<Answer>;
}

export interface GuideVideoContent {
    id: string;
    title: string;
    subtitle?: string;
    faq: Array<Faq>;
    videoId: string;
}
