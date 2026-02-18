import { Status } from 'src/common/enums/status.enum';
import { BaseEntity, Column, Entity, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';

@Entity()
export class Request extends BaseEntity {
  @Column()
  description: string;

  @Column({ type: 'enum', enum: Status, default: Status.PENDING })
  status: Status;

  @Column()
  userId: number;

  @ManyToOne(() => User, (user) => user.requests, {
    onDelete: 'CASCADE',
  })
  user: User;

  @Column()
  companyId: number;

  @ManyToOne(() => Company, (company) => company.requests, {
    onDelete: 'CASCADE',
  })
  company: Company;
}
