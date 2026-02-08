import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class ChatDto {
    @ApiProperty({ example: 'Show me my pending bookings for tomorrow.' })
    @IsString()
    @MinLength(1)
    message: string;

    @ApiProperty({ example: 'default', required: false })
    @IsOptional()
    @IsString()
    @MinLength(1)
    conversationId?: string;
}
