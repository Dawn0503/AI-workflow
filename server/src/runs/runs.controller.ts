import { Controller, Get, Param } from "@nestjs/common";
import { RunsService } from "./runs.service";

@Controller("runs")
export class RunsController {
  constructor(private readonly runs: RunsService) {}

  @Get()
  findAll() {
    return this.runs.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.runs.findOne(id);
  }
}
