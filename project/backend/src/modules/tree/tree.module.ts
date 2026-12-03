import { Module } from '@nestjs/common';
import { TreeController } from './tree.controller';
import { TreeService } from './tree.service';
import { TreeDeleteService } from './services/tree-delete.service';
import { TreeGetService } from './services/tree-get.service';
import { TreePutService } from './services/tree-put.service';

@Module({
  controllers: [TreeController],
  providers: [TreeService, TreeDeleteService, TreeGetService, TreePutService],
  exports: [TreeService],
})
export class TreeModule {}
