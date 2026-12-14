import { Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  getAllUsers() {
    const data = this.dbService.readData();
    return data.users || [];
  }

  getUserById(id: number) {
    const data = this.dbService.readData();
    const user = data.users.find((u: any) => Number(u.id) === id);
    if (!user) throw new NotFoundException('Пользователь не найден');
    return user;
  }

  updateUser(id: number, updateData: any) {
    const data = this.dbService.readData();
    const userIndex = data.users.findIndex((u: any) => Number(u.id) === id);
    if (userIndex === -1) throw new NotFoundException('Пользователь не найден');

    data.users[userIndex] = { ...data.users[userIndex], ...updateData };
    this.dbService.writeData(data);
    return data.users[userIndex];
  }

  async login(email: string, pass: string) {
    const data = this.dbService.readData();
    const user = data.users.find((u: any) => u.email === email);

    if (!user) throw new NotFoundException('Пользователь не зарегистрирован');
    if (user.isBlocked) throw new UnauthorizedException('Аккаунт заблокирован');
    if (user.password !== pass) throw new UnauthorizedException('Неверный пароль');

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = await this.jwtService.signAsync(payload);

    return { message: 'Вход выполнен', access_token: token, user };
  }

  createUser(userData: any) {
    const data = this.dbService.readData();
    if (!data.users) data.users = [];

    const existingUser = data.users.find((u: any) => u.email === userData.email);
    if (existingUser) {
      if (existingUser.isBlocked) throw new UnauthorizedException('Аккаунт заблокирован');
      throw new UnauthorizedException('Пользователь уже зарегистрирован');
    }

    const maxId = data.users.reduce((max: number, u: any) => Math.max(max, Number(u.id) || 0), 0);
    const newUser = { ...userData, id: maxId + 1, role: 'user', isBlocked: false };

    data.users.push(newUser);
    this.dbService.writeData(data);
    return newUser;
  }

  // НОВЫЙ МЕТОД: Удаление пользователя
  deleteUser(id: number) {
    const data = this.dbService.readData();
    if (!data.users) return { error: 'Пользователи не найдены' };

    data.users = data.users.filter((u: any) => Number(u.id) !== id);

    // Также удаляем посты этого пользователя
    if (data.posts) {
      data.posts = data.posts.filter((p: any) => Number(p.userId) !== id);
    }

    this.dbService.writeData(data);
    return { message: 'Пользователь удален' };
  }
}