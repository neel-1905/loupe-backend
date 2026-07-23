import { Controller, Get } from '@nestjs/common';
import { UserService } from './user.service';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @Get('me')
  getProfile(@Session() session: UserSession) {
    return { user: session.user };
  }
}
