import { Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { timingSafeEqual } from 'node:crypto';

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  private getSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) throw new ServiceUnavailableException('JWT_SECRET deve ter pelo menos 32 caracteres.');
    return secret;
  }

  private equal(left: string, right: string) {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  async login(username: string, password: string) {
    const expectedUser = process.env.ADMIN_USERNAME;
    const expectedPassword = process.env.ADMIN_PASSWORD;
    if (!expectedUser || !expectedPassword) throw new ServiceUnavailableException('Credenciais administrativas ainda não configuradas.');
    const usernameValid = this.equal(username, expectedUser);
    const passwordValid = this.equal(password, expectedPassword);
    const valid = usernameValid && passwordValid;
    if (!valid) throw new UnauthorizedException('Utilizador ou palavra-passe inválidos.');

    const access_token = await this.jwt.signAsync({}, {
      secret: this.getSecret(), subject: expectedUser, issuer: 'portfolio-api', expiresIn: '8h',
    });
    return { access_token, token_type: 'Bearer', expires_in: 28800 };
  }

  async verify(token: string) {
    try {
      const payload = await this.jwt.verifyAsync<{ sub?: string }>(token, {
        secret: this.getSecret(), issuer: 'portfolio-api',
      });
      if (typeof payload.sub !== 'string' || payload.sub !== process.env.ADMIN_USERNAME) throw new Error('Invalid subject');
      return { username: payload.sub };
    } catch {
      throw new UnauthorizedException('Sessão inválida ou expirada. Inicie sessão novamente.');
    }
  }
}
