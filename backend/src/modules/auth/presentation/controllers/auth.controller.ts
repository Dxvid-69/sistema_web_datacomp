import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from '../../application/services/auth.service';
import { RegisterCustomerRequestDto } from '../dto/request/register-customer.request.dto';
import { LoginRequestDto } from '../dto/request/login.request.dto';
import { RefreshRequestDto } from '../dto/request/refresh.request.dto';
import { GoogleLoginRequestDto } from '../dto/request/google-login.request.dto';
import {
  ForgotPasswordRequestDto,
  ResetPasswordRequestDto,
  VerifyResetCodeRequestDto,
} from '../dto/request/password-recovery.request.dto';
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

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Solicita código de recuperación (solo cuentas nativas, no Google)' })
  async forgotPassword(@Body() dto: ForgotPasswordRequestDto) {
    return this.authService.requestPasswordReset(dto.email);
  }

  @Public()
  @Post('verify-reset-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Valida el código de recuperación antes de solicitar la nueva contraseña' })
  async verifyResetCode(@Body() dto: VerifyResetCodeRequestDto) {
    return this.authService.verifyResetCode(dto.email, dto.code);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restablece la contraseña de una cuenta nativa mediante código' })
  async resetPassword(@Body() dto: ResetPasswordRequestDto) {
    return this.authService.resetPassword(dto.email, dto.code, dto.newPassword);
  }
}
