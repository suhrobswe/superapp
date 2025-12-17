import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePartnerDto } from './dto/create-partner.dto';
import { UpdatePartnerDto } from './dto/update-partner.dto';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { DeepPartial, FindOptionsWhere, ILike } from 'typeorm';
import { PartnerEntity } from 'src/core/entity/partner.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { PartnerRepository } from 'src/core/repository/partner.repository';
import { FileService } from '../file/file.service';
import { RepositoryPager } from 'src/infrastructure/lib/pagination';
import { FilterStatusDto } from './dto/status.dto';
import { SigninPartnerDto } from './dto/signin-partner.dto';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { ConfirmOTPDto } from '../user/dto/confirm-otp.dto';
import { config } from 'src/config';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import { SigninDto } from '../user/dto/signin.dto';

@Injectable()
export class PartnerService extends BaseService<
  CreatePartnerDto,
  DeepPartial<PartnerEntity>
> {
  constructor(
    @InjectRepository(PartnerEntity) repository: PartnerRepository,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly fileService: FileService,
    private readonly jwtService: JwtService,
  ) {
    super(repository);
  }

  async createPartner(
    createPartnerDto: CreatePartnerDto,
    file?: Express.Multer.File | any,
  ) {
    const {
      phone_number,
      company_name,
      address,
      inn,
      mfo,
      ceo_info,
      company_card,
      settlement_account,
    } = createPartnerDto;
    let logo = '';
    if (file) {
      logo = await this.fileService.createFile(file);
    }
    if (await this.getRepository.findOne({ where: { phone_number } })) {
      throw new ConflictException('Phone number already exist');
    }
    if (await this.getRepository.findOne({ where: { company_name } })) {
      throw new ConflictException('Company name already exist');
    }
    if (await this.getRepository.findOne({ where: { address } })) {
      throw new ConflictException('Address already exist');
    }
    if (await this.getRepository.findOne({ where: { inn } })) {
      throw new ConflictException('INN already exist');
    }
    if (await this.getRepository.findOne({ where: { mfo } })) {
      throw new ConflictException('MFO already exist');
    }
    if (await this.getRepository.findOne({ where: { ceo_info } })) {
      throw new ConflictException('Ceo info already exist');
    }
    if (await this.getRepository.findOne({ where: { company_card } })) {
      throw new ConflictException('Company card already exist');
    }
    if (await this.getRepository.findOne({ where: { settlement_account } })) {
      throw new ConflictException('Settlement account already exist');
    }
    let partner = await this.getRepository.create({
      ...createPartnerDto,
      logo,
    });
    partner = await this.getRepository.save(partner);
    return {
      status_code: 201,
      message: 'success',
      data: {},
    };
  }

  async signin(signinDto: SigninPartnerDto) {
    const partner = await this.findByPhone(signinDto.phone_number);
    if (!partner?.is_active) {
      throw new BadRequestException('Partner is not active');
    }
    if (partner.password !== signinDto.password) {
      throw new BadRequestException('Invalid password');
    }
    await this.setCache(partner.phone_number, '1111');
    return {
      status_code: 200,
      message: 'success',
      data: partner.phone_number,
    };
  }

  async confirmOTPSignin(confirmOTPDto: ConfirmOTPDto, res: Response) {
    const { phone_number, otp } = confirmOTPDto;
    const partner: PartnerEntity | any = await this.findByPhone(phone_number);
    const otp_cache = await this.getCache(confirmOTPDto.phone_number);
    if (!otp_cache || otp_cache != otp) {
      throw new BadRequestException('OTP expired or invalid phone number');
    }
    const payload = { id: partner.id, role: partner.role };
    const { access_token, refresh_token } = await this.generateTokens(payload);
    this.writeToCookie(refresh_token, res);
    return {
      status_code: 200,
      message: 'success',
      data: {
        partner,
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
    res.clearCookie('refresh_token_partner');
    return {
      status_code: 200,
      message: 'success',
      data: {},
    };
  }

  async forgotPassword(phoneDto: SigninDto) {
    const partner = await this.findByPhone(phoneDto.phone_number);
    if (!partner?.is_active) {
      throw new BadRequestException('Partner is not active');
    }
    await this.setCache(partner.phone_number, '1111');
    return {
      status_code: 200,
      message: 'success',
      data: partner.phone_number,
    };
  }

  async confirmNewPassword(confirmOTPDto: ConfirmOTPDto) {
    const { phone_number, otp } = confirmOTPDto;
    const partner: PartnerEntity | any = await this.findByPhone(phone_number);
    const otp_cache = await this.getCache(confirmOTPDto.phone_number);
    if (!otp_cache || otp_cache != otp) {
      throw new BadRequestException('OTP expired or invalid phone number');
    }
    let new_password = await this.generateStrongPassword();
    try {
      await this.getRepository.update(partner.id, {
        password: new_password,
        updated_at: Date.now(),
      });
    } catch (error) {
      throw new BadRequestException(
        `Error on set a new password on partner: ${error}`,
      );
    }
    let data = await this.getRepository.findOne({ where: { id: partner.id } });
    return {
      status_code: 200,
      message: 'success',
      data,
    };
  }

  async getAllPartners(filterDto: FilterStatusDto) {
    try {
      const { search, status, page, page_size } = filterDto;
      let where_conditions: FindOptionsWhere<PartnerEntity>[] = [];
      if (search) {
        where_conditions = [
          { phone_number: ILike(`%${search}%`) },
          { company_name: ILike(`%${search}%`) },
          { ceo_info: ILike(`%${search}%`) },
          { email: ILike(`%${search}%`) },
          { address: ILike(`%${search}%`) },
          { inn: ILike(`%${search}%`) },
          { mfo: ILike(`%${search}%`) },
          { instagram: ILike(`%${search}%`) },
          { telegram: ILike(`%${search}%`) },
          { facebook: ILike(`%${search}%`) },
        ];
      }
      let where:
        | FindOptionsWhere<PartnerEntity>
        | FindOptionsWhere<PartnerEntity>[] = where_conditions;
      if (status) {
        if (where_conditions.length) {
          where = where_conditions.map((condition) => ({
            ...condition,
            status,
          }));
        } else {
          where = { status };
        }
      }
      return RepositoryPager.findAll(this.getRepository, 'success', {
        take: +page_size,
        skip: +page,
        where,
        order: { created_at: 'DESC' },
      });
    } catch (error) {
      throw new BadRequestException(
        `Error on fetching all partners: ${error.message}`,
      );
    }
  }

  async updatePartner(
    id: string,
    updatePartnerDto: UpdatePartnerDto,
    file?: Express.Multer.File | any,
  ) {
    const partner: PartnerEntity | any = await this.getRepository.findOne({
      where: { id },
    });
    if (!partner) {
      throw new NotFoundException('Partner not found by ID');
    }
    let logo = partner.logo;
    if (file) {
      logo = await this.fileService.createFile(file);
      if (partner.logo && (await this.fileService.existFile(partner.logo))) {
        await this.fileService.deleteFile(partner.logo);
      }
    }
    if (updatePartnerDto.phone_number) {
      const exist_phone = await this.getRepository.findOne({
        where: { phone_number: updatePartnerDto.phone_number },
      });
      if (exist_phone && exist_phone.id != id) {
        throw new ConflictException('Phone number already exist');
      }
    }
    if (updatePartnerDto.email) {
      const exist_email = await this.getRepository.findOne({
        where: { email: updatePartnerDto.email },
      });
      if (exist_email && exist_email.id != id) {
        throw new ConflictException('Email address already exist');
      }
    }
    try {
      delete updatePartnerDto.logo;
      await this.getRepository.update(id, {
        ...updatePartnerDto,
        logo,
        updated_at: Date.now(),
      });
    } catch (error) {
      throw new BadRequestException(`Error on updating partner: ${error}`);
    }
    const updated_partner = await this.getRepository.findOne({ where: { id } });
    return {
      status_code: 200,
      message: 'success',
      data: updated_partner,
    };
  }

  async deletePartner(id: string) {
    const data = await this.findOneById(id);
    try {
      await this.getRepository.delete(id);
    } catch (error) {
      throw new BadRequestException(`Error on deleting partner: ${error}`);
    }
    if (data.data.logo && (await this.fileService.existFile(data.data.logo))) {
      await this.fileService.deleteFile(data.data.logo);
    }
    return {
      status_code: 200,
      message: 'success',
      data: {},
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
      res.cookie('refresh_token_partner', refresh_token, {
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

  private async generateStrongPassword(length: number = 8) {
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()-_=+[]{}|;:,.<>?';
    const getRandom = (str: string): string =>
      str[Math.floor(Math.random() * str.length)];
    let password: string[] = [
      getRandom(upper),
      getRandom(lower),
      getRandom(numbers),
      getRandom(symbols),
    ];
    const all = upper + lower + numbers + symbols;
    for (let i = password.length; i < length; i++) {
      password.push(getRandom(all));
    }
    return password.sort(() => Math.random() - 0.5).join('');
  }
}
