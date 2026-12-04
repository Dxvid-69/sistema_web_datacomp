import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from '../../application/services/users.service';
import { AssignRoleRequestDto, CreateUserRequestDto, UpdateUserRequestDto, UserResponseDto } from '../dto/users.dto';
import { PaginationQueryDto } from '../../../../shared/presentation/dto/pagination.query.dto';
import { JwtAuthGuard } from '../../../../shared/presentation/guards/jwt-auth.guard';
import { RolesGuard } from '../../../../shared/presentation/guards/roles.guard';
import { AdminRole, Roles } from '../../../../shared/presentation/decorators/roles.decorator';
import { ParseBigIntPipe } from '../../../../shared/presentation/pipes/parse-bigint.pipe';

@ApiTags('Admin Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN)
@Controller('admin/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo usuario del personal administrativo' })
  async create(@Body() dto: CreateUserRequestDto): Promise<UserResponseDto> {
    return this.usersService.createUser(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar usuarios administrativos' })
  async list(@Query() pagination: PaginationQueryDto) {
    return this.usersService.listUsers(pagination);
  }

  @Get('roles/all')
  @ApiOperation({ summary: 'Listar todos los roles disponibles del sistema' })
  async listRoles() {
    return this.usersService.listRoles();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de usuario por ID' })
  async getById(@Param('id', ParseBigIntPipe) id: bigint): Promise<UserResponseDto> {
    return this.usersService.getUserById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar datos de usuario administrativo' })
  async update(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: UpdateUserRequestDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updateUser(id, dto);
  }

  @Post(':id/roles')
  @ApiOperation({ summary: 'Asignar rol a usuario' })
  async assignRole(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Body() dto: AssignRoleRequestDto,
  ): Promise<UserResponseDto> {
    return this.usersService.assignRole(id, dto);
  }

  @Delete(':id/roles/:roleCode')
  @ApiOperation({ summary: 'Remover rol a usuario' })
  async removeRole(
    @Param('id', ParseBigIntPipe) id: bigint,
    @Param('roleCode') roleCode: string,
  ): Promise<UserResponseDto> {
    return this.usersService.removeRole(id, roleCode.toUpperCase());
  }
}
