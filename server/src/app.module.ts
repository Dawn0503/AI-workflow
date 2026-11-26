import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { EngineModule } from "./engine/engine.module";
import { WorkflowsModule } from "./workflows/workflows.module";
import { RunsModule } from "./runs/runs.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [PrismaModule, EngineModule, WorkflowsModule, RunsModule, UsersModule],
})
export class AppModule {}
