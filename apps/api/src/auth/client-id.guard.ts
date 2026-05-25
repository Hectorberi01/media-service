import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ClientIdGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { headers: Record<string, string> }>();
    const clientId = request.headers['x-client-id'];
    const expected = this.config.get<string>('CLIENT_ID');

    if (!expected) {
      throw new UnauthorizedException('CLIENT_ID non configuré sur le serveur');
    }
    if (clientId !== expected) {
      throw new UnauthorizedException('X-CLIENT-ID invalide ou manquant');
    }
    return true;
  }
}
