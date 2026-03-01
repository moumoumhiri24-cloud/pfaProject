import { Module } from '@nestjs/common';
import { DetailFactureClientService } from './detail-facture-client.service';
import { DetailFactureClientController } from './detail-facture-client.controller';
import { MathematicsService } from 'src/utility/mathematics/mathematics.service';
import { ConfigModule } from '@nestjs/config';


@Module({
    imports: [ConfigModule], // <-- Ajoute ceci
  controllers: [DetailFactureClientController],
  providers: [
    DetailFactureClientService,
    MathematicsService,
  ],
})
export class DetailFactureClientModule {}
