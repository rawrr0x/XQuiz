import { BaseEntity } from '../../common/base.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { CompanyRole } from '../../common/enums/company-role.enum';

@Entity()
export class CompanyMember extends BaseEntity {
  @ManyToOne(() => User, (user) => user.companyMembers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: number;

  @ManyToOne(() => Company, (company) => company.companyMembers)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column()
  companyId: number;

  @Column({
    type: 'enum',
    enum: CompanyRole,
    default: CompanyRole.MEMBER,
  })
  companyRole: CompanyRole;
}
