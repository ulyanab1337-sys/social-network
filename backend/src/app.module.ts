import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    // 1. Раздача статики (собранный Angular)
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'Angular', 'dist', 'social-network', 'browser'),
    }),

    // 2. Ваши модули
    JwtModule.register({
      global: true,
      secret: 'super-secret-key-for-course-work',
      signOptions: { expiresIn: '1h' },
    }),
    DatabaseModule,
    UsersModule,
    PostsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}