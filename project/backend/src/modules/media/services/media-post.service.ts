import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MediaPostService {
  constructor(private prisma: PrismaService) {}
  async upload(): Promise<any> {
    try {
        
    } catch (err) {
      console.log('media service failed: ', err);
      throw err;
    }
  }
}
