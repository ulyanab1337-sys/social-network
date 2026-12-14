import { Controller, Get, Post, Body, Put, Param, Delete } from '@nestjs/common';
import { PostsService } from './posts.service';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findAll() {
    return this.postsService.getAllPosts();
  }

  @Post()
  create(@Body() postData: any) {
    return this.postsService.createPost(postData);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateData: any) {
    // Для лайков передаем userId из тела
    return this.postsService.updatePost(Number(id), updateData, Number(updateData.userId));
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Body() body: { userId: number; role: string }) {
    // Передаем userId и role для проверки прав
    return this.postsService.deletePost(Number(id), body.userId, body.role);
  }
}