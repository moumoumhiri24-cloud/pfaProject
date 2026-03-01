import { Module } from '@nestjs/common';
import { MathematicsService } from './mathematics.service';

@Module({
  providers: [MathematicsService]
})
export class MathematicsModule {}
