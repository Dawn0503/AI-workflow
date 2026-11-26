import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateUserDto } from "./dto";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.client.user.findMany();
  }

  create(body: CreateUserDto) {
    return this.prisma.client.user.create({ data: body });
  }
}
