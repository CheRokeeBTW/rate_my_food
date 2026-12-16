import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from 'src/users/users.module';
import { SessionsModule } from './sessions/sessions.module';
import { ConfigModule } from '@nestjs/config';
import { ConfigService } from '@nestjs/config';
import { AuthGuardModule } from './guards/auth-guard.module';
import { visitorIdentityModule } from 'src/visitor-identity/visitor-identity.module';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '15m',
        },
      }),
    }),
    AuthGuardModule,
    UsersModule,
    SessionsModule,
    visitorIdentityModule
  ],

  controllers: [AuthController],

  providers: [
    AuthService,
  ],

  exports: [
    JwtModule,
  ],
})
export class AuthModule {}
