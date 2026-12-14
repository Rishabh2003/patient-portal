import { createParamDecorator, ExecutionContext, SetMetadata } from "@nestjs/common";
import type { AuthenticatedRequest, UserRole } from "./types.js";

export const PUBLIC_ROUTE_KEY = "isPublic";
export const ROLE_KEY = "requiredRoles";

// SetMetadata stores route information for guards to read later.
export const Public = () => SetMetadata(PUBLIC_ROUTE_KEY, true);

// Roles marks a controller or route with the roles that may access it.
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLE_KEY, roles);

// A custom parameter decorator makes @CurrentUser() return the signed-in user.
export const CurrentUser = createParamDecorator(
	(_data: unknown, context: ExecutionContext) =>
		context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
