import { Injectable, Logger } from '@nestjs/common';
import { OpenAI } from 'openai';

@Injectable()
export class OpenAIService {
    private readonly logger = new Logger(OpenAIService.name);
    private readonly openai: OpenAI;

    constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });
    }

    async addMessageToThread(threadId: string, content: string): Promise<void> {
        try {
            await this.openai.beta.threads.messages.create(threadId, {
                role: 'user',
                content: content
            });
            this.logger.log(`Added message to thread ${threadId}`);
        } catch (error: any) {
            this.logger.error('Failed to add message to thread', error.stack);
            throw error;
        }
    }

    async createAndRunThread(
        content: string,
        assistantId: string,
        threadId?: string
    ): Promise<{ message: string; thread_id: string }> {
        try {
            let currentThread;

            if (threadId) {
                currentThread = {
                    id: threadId
                };
                await this.addMessageToThread(threadId, content);
            } else {
                currentThread = await this.openai.beta.threads.create({
                    messages: [
                        {
                            role: 'user',
                            content: content
                        }
                    ]
                });
            }

            this.logger.log('Thread:', currentThread.id);

            const run = await this.openai.beta.threads.runs.createAndPoll(currentThread.id, {
                assistant_id: assistantId
            });

            this.logger.log('run.status', run.status);

            if (run.status === 'completed') {
                const response = await this.openai.beta.threads.messages.list(currentThread.id);
                if (response.data && response.data.length > 0) {
                    const latestMessage = response.data[0];
                    if (latestMessage.content[0].type === 'text') {
                        const latestMessageText = latestMessage.content[0].text.value;
                        this.logger.log('Latest message:', latestMessageText);
                        return {
                            message: latestMessageText.replace(/【.*?】/g, ''),
                            thread_id: currentThread.id
                        };
                    } else {
                        this.logger.log('Latest message does not contain text.');
                        return {
                            message: 'human',
                            thread_id: currentThread.id
                        };
                    }
                }
            }

            return { message: 'human', thread_id: currentThread.id };
        } catch (error: any) {
            this.logger.error('Failed to create and run thread', error.stack);
            throw error;
        }
    }
}
