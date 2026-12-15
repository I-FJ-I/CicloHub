import { IsIn, IsInt, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { PLANES } from '@app/messaging-contracts';
import type {
  AltaEstacionPeticion,
  PlanContrato,
} from '@app/messaging-contracts';

export class AltaEstacionDto implements AltaEstacionPeticion {
  @IsString()
  @IsNotEmpty()
  gestorId!: string;

  @IsIn(PLANES)
  plan!: PlanContrato;

  @IsString()
  @IsNotEmpty()
  nombre!: string;

  @IsInt()
  capacidad!: number;

  @IsNumber()
  lat!: number;

  @IsNumber()
  lon!: number;
}
