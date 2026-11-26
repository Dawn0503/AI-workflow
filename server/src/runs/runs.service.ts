import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class RunsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.client.run.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { workflow: true },
    });
  }

  async findOne(id: string) {
    const run = await this.prisma.client.run.findUnique({
      where: { id },
      include: {
        steps: { orderBy: { startedAt: "asc" } },
        workflow: true,
      },
    });
    if (!run) throw new NotFoundException({ message: "Not found" });
    return run;
  }
}
