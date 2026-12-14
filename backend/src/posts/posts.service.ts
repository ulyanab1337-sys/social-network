import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class PostsService {
  constructor(private readonly dbService: DatabaseService) {}

  getAllPosts() {
    const data = this.dbService.readData();
    return data.posts || [];
  }

  createPost(postData: any) {
    const data = this.dbService.readData();
    if (!data.posts) data.posts = [];

    const maxId = data.posts.reduce((max: number, p: any) => Math.max(max, Number(p.id) || 0), 0);
    const newPost = { ...postData, id: maxId + 1 };

    data.posts.push(newPost);
    this.dbService.writeData(data);
    return newPost;
  }

  updatePost(id: number, updateData: any, userId: number) {
    const data = this.dbService.readData();
    const postIndex = data.posts.findIndex((p: any) => Number(p.id) === id);
    if (postIndex === -1) return { error: 'Пост не найден' };

    const post = data.posts[postIndex];
    if (userId) {
      if (!post.likedBy) post.likedBy = [];
      const hasLiked = post.likedBy.includes(Number(userId));
      if (hasLiked) {
        post.likes -= 1;
        post.likedBy = post.likedBy.filter((uid: number) => uid !== Number(userId));
      } else {
        post.likes += 1;
        post.likedBy.push(Number(userId));
      }
    } else {
      Object.assign(post, updateData);
    }

    this.dbService.writeData(data);
    return post;
  }

  deletePost(id: number, userId: number, role: string) {
    const data = this.dbService.readData();
    if (!data.posts) return { error: 'Посты не найдены' };

    const postIndex = data.posts.findIndex((p: any) => Number(p.id) === id);
    if (postIndex === -1) return { error: 'Пост не найден' };

    const post = data.posts[postIndex];

    // Проверка прав: админ может всё, пользователь — только свои
    if (role !== 'admin' && Number(post.userId) !== Number(userId)) {
      return { error: 'Нет прав на удаление' };
    }

    data.posts = data.posts.filter((p: any) => Number(p.id) !== id);
    this.dbService.writeData(data);
    return { message: 'Пост удален' };
  }
}