import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConsoleLogger, Logger } from '@nestjs/common';

async function bootstrap() {
  const PORT = process.env.PORT || 5000;
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({
      prefix: 'XQuiz',
    }),
  });

  // CORS
  app.enableCors({
    origin: [process.env.CLIENT_ORIGIN],
  });

  // Swagger config
  const config = new DocumentBuilder()
    .setTitle('XQuiz')
    .setDescription('XQuiz API documnetation')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(PORT, () => Logger.log(`Server started on ${PORT} port !`));
}

bootstrap();
