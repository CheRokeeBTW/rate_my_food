import { Module } from "@nestjs/common";
import { VisitorIdentityService } from "./visitor-identity.service";

@Module({
    providers: [VisitorIdentityService],
    exports: [VisitorIdentityService],
})

export class visitorIdentityModule {}