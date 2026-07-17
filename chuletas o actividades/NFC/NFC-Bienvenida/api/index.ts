import 'reflect-metadata';
import express from 'express';
import cookieParser from 'cookie-parser';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';

// Instancia de Express reutilizada entre invocaciones "warm" de la función serverless.
// El runtime de funciones Node de Vercel ya entrega (req, res) estilo Node estándar,
// así que el propio Express app puede manejarlos directamente: no hace falta un adaptador
// tipo Lambda (serverless-http espera un evento de API Gateway, no esto).
const expressApp = express();
let bootstrapped = false;

async function ensureBootstrapped(): Promise<void> {
  if (bootstrapped) {
    return;
  }

  const app = await NestFactory.create(AppModule, new ExpressAdapter(expressApp));

  app.use(cookieParser());
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());

  await app.init();
  bootstrapped = true;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await ensureBootstrapped();
  expressApp(req, res);
}
