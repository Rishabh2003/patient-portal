import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable,
	UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLE_KEY } from "./decorators.js";
import type { AuthenticatedRequest, UserRole } from "./types.js";

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	canActivate(context: ExecutionContext): boolean {
		// Read role requirements created by @Roles(...).
		const roles = this.reflector.getAllAndOverride<UserRole[]>(ROLE_KEY, [
			context.getHandler(),
			context.getClass(),
		]);
		if (!roles?.length) {
			return true;
		}

		const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
		if (!request.user) {
			throw new UnauthorizedException("Sign in to access this information.");
		}
		if (!roles.includes(request.user.role)) {
			throw new ForbiddenException("You are not allowed to access this information.");
		}
		return true;
	}
}
