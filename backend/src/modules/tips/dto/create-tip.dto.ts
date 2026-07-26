import {
    IsString,
    IsEmail,
    IsNumber,
    IsOptional,
    IsBoolean,
    Min,
    Max,
    MaxLength,
    MinLength,
} from 'class-validator';

export class CreateTipDto {
    @IsString()
    creatorUsername: string;

    @IsString()
    @MinLength(2)
    @MaxLength(50)
    supporterName: string;

    @IsEmail()
    supporterEmail: string;

    @IsNumber()
    @Min(100) // ₹1 minimum
    @Max(100000) // ₹1000 maximum
    amount: number; // in paise

    @IsOptional()
    @IsString()
    @MaxLength(500)
    message?: string;

    @IsOptional()
    @IsBoolean()
    isAnonymous?: boolean;
}
