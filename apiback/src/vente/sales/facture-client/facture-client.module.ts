import { Module } from '@nestjs/common';
import { FactureClientService } from './facture-client.service';
import { FactureClientController } from './facture-client.controller';
import { DetailFactureClientModule } from './detail-facture-client/detail-facture-client.module';
import { utilityService } from 'src/utility/service.service';
import { MathematicsService } from 'src/utility/mathematics/mathematics.service';
import { DetailFactureClientService } from './detail-facture-client/detail-facture-client.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  
  controllers: [FactureClientController],
  providers: [
    FactureClientService,
    utilityService,
    MathematicsService,
    DetailFactureClientService,
  ],
  imports: [DetailFactureClientModule,ConfigModule],
})
export class FactureClientModule {}
