import { Controller, Get, Post, Body, Query, Delete, Param } from '@nestjs/common';
import { AppService } from './app.service';
import { DatabaseService } from './database/database.service';
import * as crypto from 'crypto'; // Для генерации уникальных ID

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly dbService: DatabaseService
  ) {}

  /*@Get()
  getHello(): string {
    return this.appService.getHello();
  }*/

  // --- ПОДПИСКИ ---
  @Get('subscriptions')
  getSubscriptions() {
    const data = this.dbService.readData();
    return data.subscriptions || [];
  }

  @Post('subscriptions')
  createSubscription(@Body() subData: any) {
    const data = this.dbService.readData();
    if (!data.subscriptions) data.subscriptions = [];

    // Генерируем числовой ID для новой подписки
    const maxId = data.subscriptions.reduce((max: number, s: any) => Math.max(max, Number(s.id) || 0), 0);

    const newSub = {
      ...subData,
      followerId: Number(subData.followerId),
      followingId: Number(subData.followingId),
      id: maxId + 1,
    };

    data.subscriptions.push(newSub);
    this.dbService.writeData(data);
    return newSub;
  }

  @Delete('subscriptions/:id')
  deleteSubscription(@Param('id') id: string) {
    const data = this.dbService.readData();
    if (!data.subscriptions) return { error: 'Подписки не найдены' };

    data.subscriptions = data.subscriptions.filter((s: any) => Number(s.id) !== Number(id));
    this.dbService.writeData(data);

    return { message: 'Подписка удалена' };
  }

  // --- КОММЕНТАРИИ ---
  @Get('comments')
  getComments(@Query('postId') postId: string) {
    const data = this.dbService.readData();
    let comments = data.comments || [];

    if (postId) {
      comments = comments.filter((c: any) => Number(c.postId) === Number(postId));
    }
    return comments;
  }

  @Post('comments')
  createComment(@Body() commentData: any) {
    const data = this.dbService.readData();
    if (!data.comments) data.comments = [];

    // Генерируем случайный строковый ID, как у старых комментариев
    const randomId = crypto.randomBytes(6).toString('hex');

    const newComment = {
      ...commentData,
      postId: Number(commentData.postId), // Принудительно число
      id: randomId,
    };

    data.comments.push(newComment);

    // ВАЖНО: Записываем обновленные данные обратно в файл
    this.dbService.writeData(data);

    return newComment;
  }
}