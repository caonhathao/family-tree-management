import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { InvalidMessageResponse } from 'src/common/messages/messages.response';
import { GENDER, LINEAGE_TYPE, TYPE_RELATIONSHIP } from '@prisma/client';

export class INodeDto {
  @ApiProperty({
    description: 'Local ID of family member, created by client',
    required: true,
    example: 'uuidv4()',
  })
  @IsNotEmpty({ message: InvalidMessageResponse.ID_EMPTY })
  @IsUUID('all', { message: InvalidMessageResponse.ID_INVAILD })
  localId: string = '';

  @ApiProperty({
    description: `Family member's name`,
    example: 'David',
    required: true,
  })
  @IsString({ message: InvalidMessageResponse.NAME_EMPTY })
  @IsNotEmpty({ message: InvalidMessageResponse.NAME_EMPTY })
  fullName: string = '';

  @ApiProperty({
    description: `Family member's gender`,
    example: 'Male',
    required: true,
  })
  @IsString({ message: InvalidMessageResponse.GENDER_INVALID })
  @IsNotEmpty({ message: InvalidMessageResponse.GENDER_EMPTY })
  @IsEnum(GENDER, { message: InvalidMessageResponse.GENDER_EMPTY })
  gender: GENDER = GENDER.OTHER;

  @ApiProperty({
    description: `Family member's DOB`,
    required: false,
  })
  @ValidateIf(
    (o: INodeDto) =>
      o.dateOfBirth !== undefined &&
      o.dateOfBirth !== null &&
      o.dateOfBirth !== '',
  )
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({
    description: `Family member's DOD`,
    required: false,
  })
  @ValidateIf(
    (o: INodeDto) =>
      o.dateOfDeath !== undefined &&
      o.dateOfDeath !== null &&
      o.dateOfDeath !== '',
  )
  @IsDateString()
  dateOfDeath?: string;

  @ApiProperty({
    description: `Confirm live/death of family member`,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isAlive?: boolean;

  @ApiProperty({
    description: `Family member's generation rank`,
    required: false,
  })
  @IsOptional()
  generation: number = 0;

  @ApiProperty({
    description: `node's position in flow graph`,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  position?: { x: number; y: number };
}

export class IRelationshipDto {
  @ApiProperty({
    description: 'Local ID of family member, created by client',
    required: true,
    example: 'uuidv4()',
  })
  @IsString({ message: InvalidMessageResponse.ID_INVAILD })
  @IsNotEmpty({ message: InvalidMessageResponse.ID_EMPTY })
  localId: string = '';

  @ApiProperty({
    description: 'ID of family member, created by client',
    required: true,
    example: 'uuidv4()',
  })
  @IsNotEmpty({ message: InvalidMessageResponse.ID_EMPTY })
  @IsUUID('all', { message: InvalidMessageResponse.ID_INVAILD })
  fromNodeId: string = '';

  @ApiProperty({
    description: 'ID of family member, created by client',
    required: true,
    example: 'uuidv4()',
  })
  @IsNotEmpty({ message: InvalidMessageResponse.ID_EMPTY })
  @IsUUID('all', { message: InvalidMessageResponse.ID_INVAILD })
  toNodeId: string = '';

  @IsEnum(TYPE_RELATIONSHIP, { message: InvalidMessageResponse.ROLE_EMPTY })
  type: string = TYPE_RELATIONSHIP.CHILD;
}

export class ITreeDto {
  @ApiProperty({
    description: 'ID of family, created by client',
    required: true,
    example: 'uuidv4()',
  })
  @IsNotEmpty({ message: InvalidMessageResponse.ID_EMPTY })
  @IsUUID('all', { message: InvalidMessageResponse.ID_INVAILD })
  localId: string = '';

  @ApiProperty({
    description: 'Name of family',
    required: true,
    example: 'Johnson Family',
  })
  @IsString({ message: InvalidMessageResponse.NAME_EMPTY })
  @IsNotEmpty({ message: InvalidMessageResponse.NAME_EMPTY })
  name: string = '';

  @ApiProperty({
    description: 'Description of family',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Type of family lineage',
    required: true,
  })
  @IsEnum(LINEAGE_TYPE, {
    message: InvalidMessageResponse.LINEAGE_TYPE_INVALID,
  })
  lineageType: string = LINEAGE_TYPE.PATRIARCHAL;
}
export class TreeDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => INodeDto)
  members: INodeDto[] = [];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => IRelationshipDto)
  relationships: IRelationshipDto[] = [];

  @IsObject()
  @ValidateNested()
  @Type(() => ITreeDto)
  tree: ITreeDto = new ITreeDto();
}
