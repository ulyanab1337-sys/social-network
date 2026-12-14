import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { DatabaseModule } from '../database/database.module'; // <-- Импортируем БД

@Module({
  imports: [DatabaseModule], // <-- Добавили сюда
  controllers: [PostsController],
  providers: [PostsService],
})
export class PostsModule {}