import { Injectable } from "@nestjs/common";
import { createHash } from "crypto";
import { create } from "domain";
import { PrismaService } from "prisma/prisma.service";

@Injectable()
export class VisitorIdentityService{

    constructor(
        private readonly prisma: PrismaService,
    ) {}

    private hashToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }

    async associateWithUser(token: string, userId: string): Promise<void>{
        const tokenHash = this.hashToken(token);

        await this.prisma.visitorIdentity.upsert({
            where: {
                tokenHash
            },
            create: {
                tokenHash,
                userId,
            },
            update: {
                userId
            },
        });
    }

    async resolveUserId(token: string): Promise<string | undefined> {
        const identity = await this.prisma.visitorIdentity.findUnique({
            where: {
                tokenHash: this.hashToken(token),
            },
            select: {
                userId: true,
            },
        }); 
        
        return identity?.userId
    }
}