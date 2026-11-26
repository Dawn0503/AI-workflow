import { Injectable } from "@nestjs/common";
import { executeWorkflow, ExecutionInput } from "../../../src/lib/engine";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class EngineService {
  constructor(private readonly prisma: PrismaService) {}

  execute(workflowId: string, input: ExecutionInput) {
    return executeWorkflow({ workflowId, input, db: this.prisma.client });
  }
}
