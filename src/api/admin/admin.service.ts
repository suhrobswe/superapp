import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { AdminEntity } from 'src/core/entity/admin.entity';
import { AdminRepository } from 'src/core/repository/admin.repository';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { DeepPartial } from 'typeorm';
import { RoleAdmin } from 'src/common/enum';
import { SigninAdminDto } from './dto/signin-admin.dto';
import { JwtService } from '@nestjs/jwt';
import { config } from 'src/config';
import { Response } from 'express';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { ConfirmOTPDto } from '../user/dto/confirm-otp.dto';
import { FileService } from '../file/file.service';

@Injectable()
export class AdminService extends BaseService<
  CreateAdminDto,
  DeepPartial<AdminEntity>
> {
  constructor(
    @InjectRepository(AdminEntity) repository: AdminRepository,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly jwtService: JwtService,
    private readonly fileService: FileService,
  ) {
    super(repository);
  }

  async createSuperAdmin(
    createAdminDto: CreateAdminDto,
    file?: Express.Multer.File | any,
  ) {
    try {
      let photo = '';
      if (file) {
        photo = await this.fileService.createFile(file);
      }
      let superadmin = await this.getRepository.create({
        ...createAdminDto,
        photo,
        role: RoleAdmin.SUPERADMIN,
      });
      superadmin = await this.getRepository.save(superadmin);
    } catch (error) {
      throw new BadRequestException(`Error on creating super admin: ${error}`);
    }
    return {
      status_code: 201,
      message: 'success',
      data: {},
    };
  }

  async createAdmin(
    createAdminDto: CreateAdminDto,
    file?: Express.Multer.File | any,
  ) {
    let photo = '';
    if (file) {
      photo = await this.fileService.createFile(file);
    }
    const { login, phone_number } = createAdminDto;
    const exist_login = await this.getRepository.findOne({
      where: { login },
    });
    if (exist_login) {
      throw new ConflictException(`Login already exist`);
    }
    if (phone_number) {
      const exist_phone = await this.getRepository.findOne({
        where: { phone_number },
      });
      if (exist_phone) {
        throw new ConflictException(`Phone number already exist`);
      }
    }
    try {
      let admin = await this.getRepository.create({
        ...createAdminDto,
        photo,
      });
      admin = await this.getRepository.save(admin);
    } catch (error) {
      throw new BadRequestException(`Error on creating admin: ${error}`);
    }
    return {
      status_code: 201,
      message: 'success',
      data: {},
    };
  }

  async signin(signinDto: SigninAdminDto) {
    const admin = await this.findByPhone(signinDto.phone_number);
    if (!admin?.is_active) {
      throw new BadRequestException('Admin is not active');
    }
    if (admin.password !== signinDto.password) {
      throw new BadRequestException('Invalid password');
    }
    await this.setCache(admin.phone_number, '1111');
    return {
      status_code: 200,
      message: 'success',
      data: admin.phone_number,
    };
  }

  async confirmOTPSignin(confirmOTPDto: ConfirmOTPDto, res: Response) {
    const { phone_number, otp } = confirmOTPDto;
    const admin: AdminEntity | any = await this.findByPhone(phone_number);
    const otp_cache = await this.getCache(confirmOTPDto.phone_number);
    if (!otp_cache || otp_cache != otp) {
      throw new BadRequestException('OTP expired or invalid phone number');
    }
    const payload = { id: admin.id, role: admin.role };
    const { access_token, refresh_token } = await this.generateTokens(payload);
    this.writeToCookie(refresh_token, res);
    return {
      status_code: 200,
      message: 'success',
      data: {
        access_token,
        access_token_expire: config.ACCESS_TOKEN_TIME,
        refresh_token,
        refresh_token_expire: config.REFRESH_TOKEN_TIME,
      },
    };
  }

  async refreshToken(refresh_token: string) {
    let data: any;
    try {
      data = await this.jwtService.verify(refresh_token, {
        secret: config.REFRESH_TOKEN_KEY,
      });
    } catch (error) {
      throw new BadRequestException(`Error on refresh token: ${error}`);
    }
    await this.findOneById(data?.id);
    const payload = {
      id: data.id,
      role: data.role,
    };
    let access_token: any;
    try {
      access_token = await this.jwtService.signAsync(payload, {
        secret: config.ACCESS_TOKEN_KEY,
        expiresIn: config.ACCESS_TOKEN_TIME,
      });
    } catch (error) {
      throw new BadRequestException(`Error on generate access token: ${error}`);
    }
    return {
      status_code: 200,
      message: 'success',
      data: {
        token: access_token,
        expire: config.ACCESS_TOKEN_TIME,
      },
    };
  }

  async logout(refresh_token: string, res: Response) {
    let data: any;
    try {
      data = await this.jwtService.verify(refresh_token, {
        secret: config.REFRESH_TOKEN_KEY,
      });
    } catch (error) {
      throw new BadRequestException(`Error on refresh token: ${error}`);
    }
    await this.findOneById(data?.id);
    res.clearCookie('refresh_token_admin');
    return {
      status_code: 200,
      message: 'success',
      data: {},
    };
  }

  async editProfile(
    id: string,
    updateAdminDto: UpdateAdminDto,
    file?: Express.Multer.File | any,
  ) {
    const admin = await this.getRepository.findOne({
      where: { id },
    });
    if (!admin) {
      throw new NotFoundException('Admin not found');
    }
    if (updateAdminDto.phone_number) {
      const exist_phone = await this.getRepository.findOne({
        where: { phone_number: updateAdminDto.phone_number },
      });
      if (exist_phone && exist_phone.id != id) {
        throw new ConflictException('Phone number already exist');
      }
    }
    if (updateAdminDto.login) {
      const exist_phone = await this.getRepository.findOne({
        where: { login: updateAdminDto.login },
      });
      if (exist_phone && exist_phone.id != id) {
        throw new ConflictException('Login already exist');
      }
    }
    let photo = admin.photo;
    if (file) {
      photo = await this.fileService.createFile(file);
      if (admin.photo && (await this.fileService.existFile(admin.photo))) {
        await this.fileService.deleteFile(admin.photo);
      }
    }
    try {
      await this.getRepository.update(id, {
        ...updateAdminDto,
        photo,
        updated_at: Date.now(),
      });
    } catch (error) {
      throw new BadRequestException(
        `Error on update profile of admin: ${error}`,
      );
    }
    const updated_admin = await this.getRepository.findOne({ where: { id } });
    return {
      status_code: 200,
      message: 'success',
      data: updated_admin,
    };
  }

  async findByPhone(phone_number: string) {
    const admin = await this.getRepository.findOne({
      where: { phone_number },
    });
    if (!admin) {
      throw new NotFoundException('Phone number not found');
    }
    return admin;
  }

  private async generateTokens(payload: object) {
    try {
      const [access_token, refresh_token] = await Promise.all([
        this.jwtService.signAsync(payload, {
          secret: config.ACCESS_TOKEN_KEY,
          expiresIn: config.ACCESS_TOKEN_TIME,
        }),
        this.jwtService.signAsync(payload, {
          secret: config.REFRESH_TOKEN_KEY,
          expiresIn: config.REFRESH_TOKEN_TIME,
        }),
      ]);
      return { access_token, refresh_token };
    } catch (error) {
      throw new BadRequestException(`Error on generate tokens: ${error}`);
    }
  }

  private async writeToCookie(refresh_token: string, res: Response) {
    try {
      res.cookie('refresh_token_admin', refresh_token, {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
      });
    } catch (error) {
      throw new BadRequestException(`Error on write to cookie: ${error}`);
    }
  }

  private async setCache(key: string, value: unknown, ttl: number = 120000) {
    try {
      await this.cacheManager.set(key, value, ttl);
    } catch (error) {
      throw new BadRequestException(`Error on write to cache: ${error}`);
    }
  }

  private async getCache(key: string) {
    try {
      const value = await this.cacheManager.get(key);
      return value;
    } catch (error) {
      throw new BadRequestException(`Error on get cache value: ${error}`);
    }
  }
}
