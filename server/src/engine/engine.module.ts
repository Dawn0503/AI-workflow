import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { EngineService } from "./engine.service";

@Module({
  imports: [PrismaModule],
  providers: [EngineService],
  exports: [EngineService],
})
export class EngineModule {}
