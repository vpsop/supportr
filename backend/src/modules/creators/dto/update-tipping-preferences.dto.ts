import {
    IsOptional,
    IsNumber,
    IsString,
    IsBoolean,
    Min,
    Max,
    MaxLength,
} from 'class-validator';

export class UpdateTippingPreferencesDto {
    @IsOptional()
    @IsNumber()
    @Min(100) // ₹1 in paise
    @Max(100000) // ₹1000 in paise
    defaultAmount?: number;

    @IsOptional()
    @IsString()
    @MaxLength(30)
    tipLabel?: string;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    thankYouMessage?: string;

    @IsOptional()
    @IsBoolean()
    showRecentSupporters?: boolean;
}
