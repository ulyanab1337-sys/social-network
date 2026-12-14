import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
@Module({
    imports: [DatabaseModule, UsersModule, PostsModule],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {
}
//# sourceMappingURL=app.module.js.map