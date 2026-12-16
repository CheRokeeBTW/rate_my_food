import { Module } from '@nestjs/common';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';
import { AuthModule } from 'src/auth/auth.module';
import { visitorIdentityModule } from 'src/visitor-identity/visitor-identity.module';

@Module({
  controllers: [PostsController],
  providers: [PostsService],
  imports: [AuthModule, visitorIdentityModule],
})
export class PostsModule {}
