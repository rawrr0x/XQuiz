import { Role } from '../../common/enums/role.enum';
import { BaseEntity } from '../../common/base.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Company } from '../companies/company.entity';
import { CompanyMember } from '../company-members/company-member.entity';
import { Invite } from '../invites/invite.entity';
import { Request } from '../requests/request.entity';
import { Notification } from '../notifications/notification.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  name: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.GUEST,
  })
  role: Role;

  @OneToMany(() => Company, (company) => company.owner)
  ownCompanies: Company[];

  @OneToMany(() => CompanyMember, (companyMember) => companyMember.user)
  companyMembers: CompanyMember[];

  @Column({ default: 0 })
  answersAmount: number;

  @Column({ default: 0 })
  rightAnswersAmount: number;

  @Column({ default: 0 })
  attemptsAmount: number;

  @Column({ nullable: true })
  lastAttemptDate: Date;

  @Column({ type: 'float', default: 0 })
  overallScore: number;

  @OneToMany(() => Invite, (invite) => invite.user)
  invites: Invite[];

  @OneToMany(() => Request, (request) => request.user)
  requests: Request[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  @Column({ nullable: true })
  password: string;
}
