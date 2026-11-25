import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { GeminiModule } from './gemini/gemini.module';
import { RecipesModule } from './recipes/recipes.module';

import { ProductsModule } from './products/products.module';
import { PantryModule } from './pantry/pantry.module';

@Module({
  imports: [PrismaModule, AuthModule, GeminiModule, RecipesModule, ProductsModule, PantryModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
