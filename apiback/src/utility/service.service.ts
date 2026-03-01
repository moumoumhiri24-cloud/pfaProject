import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import * as fs from 'fs';
import * as path from 'path';


@Injectable()
export class utilityService {
    
    deleteFile(filePath: string): void {
        fs.unlink(filePath, (err) => {
          if (err) {
            console.error('Error while deleting file:', err);
          }
        });
      }

}