import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClientModule } from './client/client.module';
import { PrismaModule } from './prisma/prisma.module';
import { PackModule } from './pack/pack.module';
import { AuthModule } from './auth/auth/auth.module';
import { FactureClientModule } from './vente/sales/facture-client/facture-client.module';
import { DetailFactureClientModule } from './vente/sales/facture-client/detail-facture-client/detail-facture-client.module';

@Module({
  imports: [ClientModule, PrismaModule, PackModule,AuthModule,FactureClientModule,DetailFactureClientModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
