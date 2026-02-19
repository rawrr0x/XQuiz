import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { User } from '../users/user.entity';
import { BaseEntity } from '../../common/base.entity';
import { Request } from '../requests/request.entity';
import { Invite } from '../invites/invite.entity';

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

  @ManyToMany(() => User, (user) => user.companies)
  @JoinTable()
  members: User[];

  @OneToMany(() => Request, (request) => request.company)
  requests: Request[];

  @OneToMany(() => Invite, (invite) => invite.company)
  invites: Invite[];
}
