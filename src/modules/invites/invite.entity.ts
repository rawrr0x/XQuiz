import { Status } from '../../common/enums/status.enum';
import { Column, Entity, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { BaseEntity } from '../../common/base.entity';

@Entity()
export class Invite extends BaseEntity {
  @Column()
  description: string;

  @Column({ type: 'enum', enum: Status, default: Status.PENDING })
  status: Status;

  @Column()
  userId: number;

  @ManyToOne(() => User, (user) => user.invites)
  user: User;

  @Column()
  companyId: number;

  @ManyToOne(() => Company, (company) => company.invites)
  company: Company;
}
