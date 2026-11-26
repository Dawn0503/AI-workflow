import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import {
  CreateWorkflowDto,
  UpdateWorkflowDto,
  WorkflowEdgeDto,
  WorkflowNodeDto,
} from "./dto";

@Injectable()
export class WorkflowsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly graphInclude = { nodes: true, edges: true } satisfies Prisma.WorkflowInclude;

  findAll() {
    return this.prisma.client.workflow.findMany({
      include: this.graphInclude,
      orderBy: { updatedAt: "desc" },
    });
  }

  async findOne(id: string) {
    const workflow = await this.prisma.client.workflow.findUnique({
      where: { id },
      include: this.graphInclude,
    });
    if (!workflow) throw new NotFoundException({ message: "Not found" });
    return workflow;
  }

  create(body: CreateWorkflowDto) {
    return this.prisma.client.$transaction(async (tx) => {
      const workflow = await tx.workflow.create({
        data: { name: body.name, description: body.description },
      });
      await this.replaceGraph(tx, workflow.id, body.nodes ?? [], body.edges ?? []);
      return tx.workflow.findUniqueOrThrow({
        where: { id: workflow.id },
        include: this.graphInclude,
      });
    });
  }

  async update(id: string, body: UpdateWorkflowDto) {
    await this.findOne(id);
    return this.prisma.client.$transaction(async (tx) => {
      await tx.workflow.update({
        where: { id },
        data: { name: body.name, description: body.description },
      });
      await tx.workflowEdge.deleteMany({ where: { workflowId: id } });
      await tx.workflowNode.deleteMany({ where: { workflowId: id } });
      await this.replaceGraph(tx, id, body.nodes, body.edges);
      return tx.workflow.findUniqueOrThrow({
        where: { id },
        include: this.graphInclude,
      });
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.client.workflow.delete({ where: { id } });
    return { ok: true };
  }

  private async replaceGraph(
    tx: Prisma.TransactionClient,
    workflowId: string,
    nodes: WorkflowNodeDto[],
    edges: WorkflowEdgeDto[],
  ) {
    const idMap = new Map<string, string>();
    for (const node of nodes) {
      const created = await tx.workflowNode.create({
        data: {
          workflowId,
          type: node.type,
          label: node.label ?? null,
          positionX: Number(node.position?.x ?? 0),
          positionY: Number(node.position?.y ?? 0),
          config: (node.config ?? {}) as Prisma.InputJsonValue,
        },
      });
      if (node.id) idMap.set(node.id, created.id);
    }

    for (const edge of edges) {
      await tx.workflowEdge.create({
        data: {
          workflowId,
          sourceNodeId: idMap.get(edge.sourceNodeId) ?? edge.sourceNodeId,
          targetNodeId: idMap.get(edge.targetNodeId) ?? edge.targetNodeId,
          label: edge.label ?? null,
          condition: edge.condition === undefined
            ? undefined
            : (edge.condition as Prisma.InputJsonValue),
        },
      });
    }
  }
}
