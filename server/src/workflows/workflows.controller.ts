import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  InternalServerErrorException,
  Param,
  Post,
  Put,
} from "@nestjs/common";
import { EngineService } from "../engine/engine.service";
import { CreateWorkflowDto, RunWorkflowDto, UpdateWorkflowDto } from "./dto";
import { WorkflowsService } from "./workflows.service";

@Controller("workflows")
export class WorkflowsController {
  constructor(
    private readonly workflows: WorkflowsService,
    private readonly engine: EngineService,
  ) {}

  @Get()
  findAll() {
    return this.workflows.findAll();
  }

  @Post()
  create(@Body() body: CreateWorkflowDto) {
    return this.workflows.create(body);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.workflows.findOne(id);
  }

  @Put(":id")
  update(@Param("id") id: string, @Body() body: UpdateWorkflowDto) {
    return this.workflows.update(id, body);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.workflows.remove(id);
  }

  @Post(":id/run")
  @HttpCode(202)
  async run(@Param("id") id: string, @Body() body: RunWorkflowDto) {
    try {
      return await this.engine.execute(id, body.input ?? {});
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      throw new InternalServerErrorException({ error: message });
    }
  }
}
