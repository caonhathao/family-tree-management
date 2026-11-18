import { Controller, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AtGuard } from '../auth/guards/auth.guard';
import { AlbumService } from './albums.service';

//Receive HTTP requests from the frontend.
@ApiTags('album')
@ApiBearerAuth()
@UseGuards(AtGuard)
@Controller('album')
export class AlbumController {
  constructor(private readonly albumService: AlbumService) {}
}
