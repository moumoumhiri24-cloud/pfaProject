import { Controller } from '@nestjs/common';
import { DetailFactureClientService } from './detail-facture-client.service';

@Controller('detail-facture-client')
export class DetailFactureClientController {
  constructor(private readonly detailFactureClientService: DetailFactureClientService) {}
}
