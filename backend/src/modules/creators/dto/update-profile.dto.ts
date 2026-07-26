import {
    IsString,
    IsOptional,
    IsUrl,
    MaxLength,
    IsObject,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class SocialLinksDto {
    @IsOptional()
    @IsUrl()
    twitter?: string;

    @IsOptional()
    @IsUrl()
    instagram?: string;

    @IsOptional()
    @IsUrl()
    youtube?: string;

    @IsOptional()
    @IsUrl()
    linkedin?: string;

    @IsOptional()
    @IsUrl()
    github?: string;
}

export class UpdateProfileDto {
    @IsOptional()
    @IsString()
    @MaxLength(50)
    name?: string;

    @IsOptional()
    @IsString()
    @MaxLength(300)
    bio?: string;

    @IsOptional()
    @IsUrl()
    website?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    location?: string;

    @IsOptional()
    @IsObject()
    @ValidateNested()
    @Type(() => SocialLinksDto)
    socialLinks?: SocialLinksDto;
}
