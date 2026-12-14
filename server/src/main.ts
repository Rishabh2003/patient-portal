import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

async function bootstrap(): Promise<void> {
	// NestFactory creates the application container and starts the NestJS app.
	const app = await NestFactory.create(AppModule);

	// Every route below this application is prefixed with /api.
	// For example, AuthController's "login" route becomes /api/auth/login.
	app.setGlobalPrefix("api");

	// ValidationPipe checks incoming DTO objects before the controller runs.
	app.useGlobalPipes(new ValidationPipe({
		transform: true,
		whitelist: true,
		forbidNonWhitelisted: true,
	}));

	const port = Number(process.env.PORT ?? 4000);
	// This opens the HTTP server and begins accepting requests.
	await app.listen(port);
}

void bootstrap();
