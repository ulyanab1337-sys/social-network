import { Controller, Get, Post, Body, Param, Patch, Delete, Res } from '@nestjs/common';
import { UsersService } from './users.service';
import type { Response } from 'express';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() { return this.usersService.getAllUsers(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.usersService.getUserById(Number(id)); }

  @Post('login')
  async login(@Body() body: { email: string; password: string }, @Res({ passthrough: true }) res: Response) {
    const result = await this.usersService.login(body.email, body.password);
    res.cookie('access_token', result.access_token, { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 3600000, path: '/' });
    return result;
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', { path: '/' });
    return { message: 'Выход выполнен' };
  }

  @Post()
  createUser(@Body() userData: any) { return this.usersService.createUser(userData); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateData: any) { return this.usersService.updateUser(Number(id), updateData); }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.usersService.deleteUser(Number(id)); }
}