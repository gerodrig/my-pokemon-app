// main.spec.ts
// Mock AppModule first to avoid loading the real one
jest.mock('./app.module', () => ({
  AppModule: class {},
}));

// Mock the NestJS modules
jest.mock('@nestjs/core', () => ({
  NestFactory: {
    create: jest.fn().mockImplementation(() => {
      return Promise.resolve({
        useGlobalPipes: jest.fn().mockReturnThis(),
        setGlobalPrefix: jest.fn().mockReturnThis(),
        listen: jest.fn().mockResolvedValue(undefined),
      });
    }),
  },
}));

jest.mock('@nestjs/common', () => ({
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  ValidationPipe: jest.fn().mockImplementation((options) => options),
  Injectable: () => jest.fn(),
  Controller: () => jest.fn(),
  Get: () => jest.fn(),
  Post: () => jest.fn(),
  Put: () => jest.fn(),
  Delete: () => jest.fn(),
  Patch: () => jest.fn(),
  Module: () => jest.fn(),
}));

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { bootstrap } from './main';

describe('Main.ts Bootstrap', () => {
  let mockApp: {
    useGlobalPipes: jest.Mock;
    setGlobalPrefix: jest.Mock;
    listen: jest.Mock;
  };

  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetAllMocks();

    mockApp = {
      useGlobalPipes: jest.fn(),
      setGlobalPrefix: jest.fn(),
      listen: jest.fn(),
    };

    (NestFactory.create as jest.Mock).mockResolvedValue(mockApp);

    // Setup ValidationPipe mock
    (ValidationPipe as unknown as jest.Mock).mockImplementation(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      (options) => options,
    );

    // Reset env variables
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    // Restore environment
    process.env = originalEnv;
  });

  it('Should create application', async () => {
    await bootstrap();

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(NestFactory.create).toHaveBeenLastCalledWith(AppModule);
  });

  it('Should set global prefix', async () => {
    await bootstrap();

    expect(mockApp.setGlobalPrefix).toHaveBeenCalledWith('api');
  });

  it('Should listen to port 3000 if env port not set', async () => {
    await bootstrap();

    expect(mockApp.listen).toHaveBeenCalledWith(3000);
  });

  it('Should listen on env port', async () => {
    process.env.PORT = '4200';

    await bootstrap();

    expect(mockApp.listen).toHaveBeenCalledWith(process.env.PORT);
  });

  it('Should use global pipes', async () => {
    await bootstrap();

    expect(mockApp.useGlobalPipes).toHaveBeenCalledWith(
      expect.objectContaining({
        // errorHttpStatusCode: 400,
        forbidNonWhitelisted: true,
        whitelist: true,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        // validatorOptions: expect.objectContaining({
        //   forbidNonWhitelisted: true,
        //   whitelist: true,
        // }),
      }),
    );
  });
});
