import { ConfigService } from '@nestjs/config';
import { Strategy } from 'passport-jwt';
import { PrismaService } from '../../../../infrastructure/database/prisma.service';
import { ActorType, JwtPayload } from '../../domain/enums/actor-type.enum';
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly configService;
    private readonly prisma;
    constructor(configService: ConfigService, prisma: PrismaService);
    validate(payload: JwtPayload): Promise<{
        sub: string;
        email: string;
        name: string;
        actorType: ActorType;
        roles: string[];
    } | {
        sub: string;
        email: string | null;
        name: string;
        actorType: ActorType;
        roles?: undefined;
    }>;
}
export {};
