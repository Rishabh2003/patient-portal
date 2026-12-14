import {
	CanActivate,
	ExecutionContext,
	Injectable,
	UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthService } from "../auth/auth.service.js";
import { PUBLIC_ROUTE_KEY } from "./decorators.js";
import type { AuthenticatedRequest } from "./types.js";

@Injectable()
export class SessionAuthGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly authService: AuthService,
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		// Guards decide whether a request may reach a controller method.
		const isPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_ROUTE_KEY, [
			context.getHandler(),
			context.getClass(),
		]);
		if (isPublic) {
			return true;
		}

		const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
		const authorization = request.headers.authorization ?? "";
		const match = /^Bearer ([a-f0-9]{64})$/i.exec(authorization);
		if (!match) {
			throw new UnauthorizedException("Sign in to access this information.");
		}

		const session = this.authService.findSessionForToken(match[1]);
		if (!session) {
			throw new UnauthorizedException("Your session has expired. Please sign in again.");
		}

		request.user = session.user;
		request.tokenHash = session.tokenHash;
		return true;
	}
}
