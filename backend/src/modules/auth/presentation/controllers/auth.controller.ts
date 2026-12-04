import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from '../../application/services/auth.service';
import { RegisterCustomerRequestDto } from '../dto/request/register-customer.request.dto';
import { LoginRequestDto } from '../dto/request/login.request.dto';
import { RefreshRequestDto } from '../dto/request/refresh.request.dto';
import { GoogleLoginRequestDto } from '../dto/request/google-login.request.dto';
import { AuthResponseDto } from '../dto/response/auth.response.dto';
import { Public } from '../../../../shared/presentation/decorators/public.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Registro de nuevo cliente en la tienda' })
  @ApiOkResponse({ type: AuthResponseDto })
  async register(@Body() dto: RegisterCustomerRequestDto): Promise<AuthResponseDto> {
    return this.authService.registerCustomer(dto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Inicio de sesión para clientes registrados' })
  @ApiOkResponse({ type: AuthResponseDto })
  async loginCustomer(@Body() dto: LoginRequestDto): Promise<AuthResponseDto> {
    return this.authService.loginCustomer(dto);
  }

  @Public()
  @Post('admin/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Inicio de sesión para personal administrativo (usuarios)' })
  @ApiOkResponse({ type: AuthResponseDto })
  async loginAdmin(@Body() dto: LoginRequestDto): Promise<AuthResponseDto> {
    return this.authService.loginAdmin(dto);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renovación de tokens de acceso mediante Refresh Token' })
  async refresh(@Body() dto: RefreshRequestDto) {
    return this.authService.refreshToken(dto.refreshToken);
  }

  @Public()
  @Get('google/config')
  @ApiOperation({ summary: 'Obtiene la configuración pública de Google OAuth para la tienda' })
  getGoogleConfig() {
    return this.authService.getGoogleAuthConfig();
  }

  @Public()
  @Post('google')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Autenticación / vinculación segura con cuenta de Google' })
  @ApiOkResponse({ type: AuthResponseDto })
  async googleLogin(@Body() dto: GoogleLoginRequestDto): Promise<AuthResponseDto> {
    return this.authService.loginWithGoogle(dto);
  }
}
