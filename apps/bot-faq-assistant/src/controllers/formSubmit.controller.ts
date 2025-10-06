import { Controller, Post, Body, HttpException, HttpStatus, Logger, Res } from '@nestjs/common';
import type { Response } from 'express';
import { FormSubmitService } from '../services/formSubmit.service';

@Controller('form/submit')
export class FormSubmitController {
    private readonly logger = new Logger(FormSubmitController.name);
    constructor(private readonly formSubmitService: FormSubmitService) {
        this.logger.log('ConversationService initialized');
    }

    @Post('payment')
    async handlePaymentFormSubmission(@Body() payload: any, @Res() res: Response): Promise<void> {
        try {
            await this.formSubmitService.handleUserPaymentFormSubmit(payload);
            res.status(HttpStatus.OK).send({ message: 'Form submitted successfully' });
        } catch (error: any) {
            this.logger.error('Error processing form', error.message);
            throw new HttpException(
                typeof error === 'string' ? error : 'Error processing form',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    @Post('email')
    async handleEmailFormSubmission(@Body() payload: any, @Res() res: Response): Promise<void> {
        try {
            await this.formSubmitService.handleUserEmailFormSubmit(payload);
            res.status(HttpStatus.OK).send({ message: 'Form submitted successfully' });
        } catch (error: any) {
            this.logger.error('Error processing form', error.message);
            throw new HttpException(
                typeof error === 'string' ? error : 'Error processing form',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    @Post('feedback')
    async handleFeedBackFormSubmission(@Body() payload: any, @Res() res: Response): Promise<void> {
        try {
            await this.formSubmitService.handleFeedBackFormSubmit(payload);
            res.status(HttpStatus.OK).send({ message: 'Form submitted successfully' });
        } catch (error: any) {
            this.logger.error('Error processing form', error.message);
            throw new HttpException(
                typeof error === 'string' ? error : 'Error processing form',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    @Post('core')
    async handleCoreFormSubmission(@Body() payload: any, @Res() res: Response): Promise<void> {
        try {
            await this.formSubmitService.handleCoreFormSubmit(payload);
            res.status(HttpStatus.OK).send({ message: 'Form submitted successfully' });
        } catch (error: any) {
            this.logger.error('Error processing form', error.message);
            throw new HttpException(
                typeof error === 'string' ? error : 'Error processing form',
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
}
