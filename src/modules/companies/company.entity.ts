import { Column, Entity, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';
import { BaseEntity } from '../../common/base.entity';

@Entity('companies')
export class Company extends BaseEntity {
  @Column()
  name: string;

  @Column()
  description: string;

  @Column()
  visible: boolean;

  @Column()
  ownerId: number;

  @ManyToOne(() => User, (user) => user.ownCompanies)
  owner: User;
}
